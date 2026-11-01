// Added by Nihal Mishra, 2026-11-01 (MARKEYE-169). Lets memory search see
// recent human channel messages, so a fact posted seconds ago can be answered
// right away while supermemory is still turning it into a memory.
import type { SlackMemoryScope } from "../memory"
import { resolveBrainReadContainerTags } from "../memory/read-scope"
import type { CompanyBrainAgent } from "../turn/agent"
import { lookupSlackConversationInfo } from "./client"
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
/** Most readable channels read per search. */
const MAX_READABLE_CHANNELS = 100
/** Most channels with recent activity looked at while finding readable ones. */
const MAX_SCANNED_CHANNELS = 1000
/** Most live Slack privacy checks per search. */
const MAX_LIVE_CHECKS = 10
/** A live privacy check slower than this counts as unknown privacy. */
const LIVE_CHECK_TIMEOUT_MS = 3000

/** Resolves to the check's result, or undefined on timeout or error. */
async function withTimeout<T>(
	promise: Promise<T>,
	ms: number,
): Promise<T | undefined> {
	let timer: ReturnType<typeof setTimeout> | undefined
	try {
		return await Promise.race([
			promise,
			new Promise<undefined>((resolve) => {
				timer = setTimeout(() => resolve(undefined), ms)
			}),
		])
	} catch {
		return undefined
	} finally {
		if (timer !== undefined) clearTimeout(timer)
	}
}

export type RecentUnsavedResult = {
	messages: RecentChannelMessage[]
	channelNames: Map<string, string>
	/** Channels left out because the asker may not read them. */
	skippedChannels: number
}

/** Live privacy check for one channel: true private, false public, undefined unknown. */
export type ChannelPrivacyCheck = (channelId: string) => Promise<boolean | undefined>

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

/** Default live check: Slack conversations.info with the workspace bot token. */
function slackPrivacyCheck(botToken: string | undefined): ChannelPrivacyCheck {
	return async (channelId) => {
		if (!botToken) return undefined
		const result = await lookupSlackConversationInfo(botToken, channelId)
		return result.ok ? result.info.isPrivate : undefined
	}
}

/**
 * Human messages from the last RECENT_UNSAVED_WINDOW_MS in channels the asker
 * may read (the same container tags memory search reads), ranked against the
 * query. Access is checked per channel before any message is read, and
 * channels are scanned in activity order until enough readable ones are
 * found. Channels read through the shared brain (cached as public) are
 * re-checked live with Slack before their messages are returned, so a stale
 * cache can never expose a channel that became private. Never throws: on any
 * failure it returns no messages, so memory search keeps working.
 */
export async function findRecentUnsavedMessages(
	agent: CompanyBrainAgent,
	args: {
		teamId: string | undefined
		botToken: string | undefined
		query: string
		scope: SlackMemoryScope | undefined
		containerTagsOverride?: string[]
		nowMs?: number
		/** Override for tests; defaults to a live Slack lookup. */
		checkPrivacy?: ChannelPrivacyCheck
	},
): Promise<RecentUnsavedResult> {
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
				SELECT channel_id FROM brain_slack_event
				WHERE team_id = ${args.teamId}
					AND received_at >= ${sinceMs}
					AND channel_id NOT LIKE 'D%'
				GROUP BY channel_id
				ORDER BY MAX(received_at) DESC
				LIMIT ${MAX_SCANNED_CHANNELS}
			`
			.map((row) => row.channel_id)
		if (channelIds.length === 0) return empty

		let skippedChannels = 0
		let readableChannels = 0
		const channelNames = new Map<string, string>()
		/** Channels readable only because the cache says public; re-checked live. */
		const viaPublicCache = new Set<string>()
		const candidates: RecentChannelMessage[] = []
		for (const channelId of channelIds) {
			if (readableChannels >= MAX_READABLE_CHANNELS) break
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
			readableChannels += 1
			if (!access.privateChannelIds.has(channelId)) viaPublicCache.add(channelId)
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

		// Rank every candidate, then fill the result in rank order. A channel
		// read through the public cache is re-checked live the first time one
		// of its messages is reached, so a channel that turns out private or
		// unknown is dropped and lower-ranked messages fill its place.
		const ranked = rankRecentMessages(candidates, args.query, candidates.length)
		const checkPrivacy = args.checkPrivacy ?? slackPrivacyCheck(args.botToken)
		const liveVerdict = new Map<string, boolean>()
		const messages: RecentChannelMessage[] = []
		for (const message of ranked) {
			if (messages.length >= RECENT_UNSAVED_LIMIT) break
			if (viaPublicCache.has(message.channelId)) {
				let confirmed = liveVerdict.get(message.channelId)
				if (confirmed === undefined) {
					if (liveVerdict.size >= MAX_LIVE_CHECKS) break
					confirmed =
						(await withTimeout(
							checkPrivacy(message.channelId),
							LIVE_CHECK_TIMEOUT_MS,
						)) === false
					liveVerdict.set(message.channelId, confirmed)
					if (!confirmed) skippedChannels += 1
				}
				if (!confirmed) continue
			}
			messages.push(message)
		}
		return { messages, channelNames, skippedChannels }
	} catch (error) {
		console.warn("[company-brain] recent unsaved lookup failed:", error)
		return empty
	}
}
