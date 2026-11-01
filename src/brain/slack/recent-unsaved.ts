// Added by Nihal Mishra, 2026-11-01 (MARKEYE-169). Lets memory search see
// human channel messages that channel-observe has not saved to supermemory
// yet, so a fact posted seconds ago can be answered right away.
import type { SlackMemoryScope } from "../memory"
import { resolveBrainReadContainerTags } from "../memory/read-scope"
import type { CompanyBrainAgent } from "../turn/agent"
import { ensureChannelObserveTables } from "./channel-observe"
import { ensureSlackEventStoreTables } from "./event-store"
import { ensureSlackProfileCacheTable } from "./profile-cache"
import {
	type ChannelPrivacy,
	canReadChannel,
	mayBeMissingFromMemory,
	RECENT_UNSAVED_LIMIT,
	RECENT_UNSAVED_WINDOW_MS,
	type RecentChannelMessage,
	rankRecentMessages,
	readableChannelAccess,
} from "./recent-unsaved-match"

/** Upper bound on raw rows read before privacy filtering and ranking. */
const MAX_CANDIDATE_ROWS = 400

export type RecentUnsavedResult = {
	messages: RecentChannelMessage[]
	channelNames: Map<string, string>
	/** Candidate rows dropped because the channel was not readable. */
	skippedChannels: number
}

/**
 * Human messages newer than each channel's observe cursor, from channels the
 * asker may read (the same container tags memory search reads), ranked
 * against the query. Never throws: on any failure it returns no messages, so
 * memory search keeps working.
 */
export function findRecentUnsavedMessages(
	agent: CompanyBrainAgent,
	args: {
		teamId: string | undefined
		query: string
		scope: SlackMemoryScope | undefined
		containerTagsOverride?: string[]
		nowMs?: number
	},
): RecentUnsavedResult {
	const empty: RecentUnsavedResult = {
		messages: [],
		channelNames: new Map(),
		skippedChannels: 0,
	}
	if (!args.teamId) return empty
	try {
		const access = readableChannelAccess(
			resolveBrainReadContainerTags(agent, args.scope, args.containerTagsOverride),
		)
		if (!access.publicChannels && access.privateChannelIds.size === 0) {
			return empty
		}
		ensureSlackEventStoreTables(agent)
		ensureChannelObserveTables(agent)
		ensureSlackProfileCacheTable(agent)
		const nowMs = args.nowMs ?? Date.now()
		const sinceMs = nowMs - RECENT_UNSAVED_WINDOW_MS
		const rows = agent.sql<{
			channel_id: string
			event_ts: string
			user_id: string
			text: string
			received_at: number
		}>`
			SELECT channel_id, event_ts, user_id, text, received_at
			FROM brain_slack_event
			WHERE team_id = ${args.teamId}
				AND received_at >= ${sinceMs}
				AND is_deleted = 0
				AND is_bot = 0
				AND bot_id IS NULL
				AND app_id IS NULL
				AND (subtype IS NULL OR subtype = '')
				AND user_id IS NOT NULL
				AND text IS NOT NULL
				AND channel_id NOT LIKE 'D%'
			ORDER BY event_ts DESC
			LIMIT ${MAX_CANDIDATE_ROWS}
		`
		if (rows.length === 0) return empty

		const channelIds = [...new Set(rows.map((row) => row.channel_id))]
		const privacy = new Map<string, ChannelPrivacy>()
		const channelNames = new Map<string, string>()
		const cursors = new Map<string, string>()
		for (const channelId of channelIds) {
			const info = agent.sql<{
				name: string | null
				is_private: number | null
				lookup_ok: number
			}>`
				SELECT name, is_private, lookup_ok FROM brain_slack_channel_cache
				WHERE team_id = ${args.teamId} AND channel_id = ${channelId}
			`[0]
			privacy.set(
				channelId,
				!info?.lookup_ok || info.is_private === null
					? "unknown"
					: info.is_private
						? "private"
						: "public",
			)
			if (info?.name) channelNames.set(channelId, info.name)
			const key = `${args.teamId}:${channelId}`
			cursors.set(
				channelId,
				agent.sql<{ last_ts: string }>`
					SELECT last_ts FROM brain_channel_observe_cursor
					WHERE channel = ${key} OR channel = ${channelId}
					ORDER BY CASE WHEN channel = ${key} THEN 0 ELSE 1 END
					LIMIT 1
				`[0]?.last_ts ?? "",
			)
		}

		let skippedChannels = 0
		const candidates: RecentChannelMessage[] = []
		for (const row of rows) {
			if (!canReadChannel(row.channel_id, privacy.get(row.channel_id) ?? "unknown", access)) {
				skippedChannels += 1
				continue
			}
			// Saved and searchable by now: memory search covers it.
			if (
				!mayBeMissingFromMemory(
					{ ts: row.event_ts, receivedAtMs: row.received_at },
					cursors.get(row.channel_id) ?? "",
					nowMs,
				)
			) {
				continue
			}
			candidates.push({
				channelId: row.channel_id,
				ts: row.event_ts,
				userId: row.user_id,
				text: row.text,
			})
		}
		return {
			messages: rankRecentMessages(candidates, args.query, RECENT_UNSAVED_LIMIT),
			channelNames,
			skippedChannels,
		}
	} catch (error) {
		console.warn("[company-brain] recent unsaved lookup failed:", error)
		return empty
	}
}
