// Added by Nihal Mishra, 2026-11-01 (MARKEYE-169). Lets memory search see
// recent human channel messages, so a fact posted seconds ago can be answered
// right away while supermemory is still turning it into a memory.
import type { SlackMemoryScope } from "../memory"
import { resolveBrainReadContainerTags } from "../memory/read-scope"
import type { CompanyBrainAgent } from "../turn/agent"
import { ensureSlackEventStoreTables } from "./event-store"
import { ensureSlackProfileCacheTable } from "./profile-cache"
import {
	type ChannelPrivacy,
	canReadChannel,
	RECENT_UNSAVED_LIMIT,
	RECENT_UNSAVED_WINDOW_MS,
	type RecentChannelMessage,
	rankRecentMessages,
	readableChannelAccess,
} from "./recent-unsaved-match"

/** Most messages read per readable channel before ranking. */
const MAX_ROWS_PER_CHANNEL = 200
/** Most channels with recent activity checked per search. */
const MAX_CHANNELS = 100

export type RecentUnsavedResult = {
	messages: RecentChannelMessage[]
	channelNames: Map<string, string>
	/** Channels with recent activity left out because the asker may not read them. */
	skippedChannels: number
}

/** Privacy from the channel cache; missing, failed or expired entries are unknown. */
function channelPrivacy(
	info:
		| { is_private: number | null; lookup_ok: number; expires_at: number }
		| undefined,
	nowMs: number,
): ChannelPrivacy {
	if (!info?.lookup_ok || info.expires_at <= nowMs || info.is_private === null) {
		return "unknown"
	}
	return info.is_private ? "private" : "public"
}

/**
 * Human messages from the last RECENT_UNSAVED_WINDOW_MS in channels the asker
 * may read (the same container tags memory search reads), ranked against the
 * query. Readability is checked per channel before any message is read, so
 * busy unreadable channels cannot crowd out readable ones. Never throws: on
 * any failure it returns no messages, so memory search keeps working.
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
		ensureSlackProfileCacheTable(agent)
		const nowMs = args.nowMs ?? Date.now()
		const sinceMs = nowMs - RECENT_UNSAVED_WINDOW_MS
		const sinceSeconds = sinceMs / 1000

		const channelIds = agent
			.sql<{ channel_id: string }>`
				SELECT DISTINCT channel_id FROM brain_slack_event
				WHERE team_id = ${args.teamId}
					AND received_at >= ${sinceMs}
					AND channel_id NOT LIKE 'D%'
				LIMIT ${MAX_CHANNELS}
			`
			.map((row) => row.channel_id)
		if (channelIds.length === 0) return empty

		let skippedChannels = 0
		const channelNames = new Map<string, string>()
		const candidates: RecentChannelMessage[] = []
		for (const channelId of channelIds) {
			const info = agent.sql<{
				name: string | null
				is_private: number | null
				lookup_ok: number
				expires_at: number
			}>`
				SELECT name, is_private, lookup_ok, expires_at
				FROM brain_slack_channel_cache
				WHERE team_id = ${args.teamId} AND channel_id = ${channelId}
			`[0]
			if (!canReadChannel(channelId, channelPrivacy(info, nowMs), access)) {
				skippedChannels += 1
				continue
			}
			if (info?.name) channelNames.set(channelId, info.name)
			const rows = agent.sql<{
				event_ts: string
				user_id: string
				text: string
			}>`
				SELECT event_ts, user_id, text
				FROM brain_slack_event
				WHERE team_id = ${args.teamId}
					AND channel_id = ${channelId}
					AND received_at >= ${sinceMs}
					AND CAST(event_ts AS REAL) >= ${sinceSeconds}
					AND is_deleted = 0
					AND is_bot = 0
					AND bot_id IS NULL
					AND app_id IS NULL
					AND (subtype IS NULL OR subtype = '')
					AND user_id IS NOT NULL
					AND text IS NOT NULL
				ORDER BY event_ts DESC
				LIMIT ${MAX_ROWS_PER_CHANNEL}
			`
			for (const row of rows) {
				candidates.push({
					channelId,
					ts: row.event_ts,
					userId: row.user_id,
					text: row.text,
				})
			}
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
