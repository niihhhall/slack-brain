// Added by Nihal Mishra, 2026-11-01 (MARKEYE-169). Pure helpers for finding
// recent channel messages that channel-observe has not saved to memory yet.
// No imports, so the privacy and matching rules are unit testable.

/** supermemory container tag of the shared Team Brain (public channels). */
export const SHARED_CONTAINER_TAG = "sm_org_shared"
const PRIVATE_CHANNEL_TAG_PREFIX = "slack_channel_"

/** How far back unsaved messages may come from. */
export const RECENT_UNSAVED_WINDOW_MS = 30 * 60 * 1000
/** Most unsaved messages added to one search result. */
export const RECENT_UNSAVED_LIMIT = 15
/**
 * Messages this recent are included even after channel-observe saved them:
 * supermemory needs up to about a minute after the save before a memory is
 * searchable, and this covers that gap.
 */
export const RECENT_ALWAYS_INCLUDE_MS = 5 * 60 * 1000

/**
 * True when a message may be missing from memory search: newer than the
 * channel's observe cursor, or received within RECENT_ALWAYS_INCLUDE_MS.
 */
export function mayBeMissingFromMemory(
	message: { ts: string; receivedAtMs: number },
	cursorTs: string,
	nowMs: number,
): boolean {
	if (message.ts > cursorTs) return true
	return nowMs - message.receivedAtMs <= RECENT_ALWAYS_INCLUDE_MS
}

export type RecentChannelMessage = {
	channelId: string
	ts: string
	userId: string
	text: string
}

export type ChannelPrivacy = "public" | "private" | "unknown"

/**
 * Which channels the asker may read unsaved messages from, derived from the
 * same container tags memory search reads. The shared tag allows public
 * channels; each `slack_channel_<id>` tag allows that private channel.
 */
export function readableChannelAccess(readTags: readonly string[]): {
	publicChannels: boolean
	privateChannelIds: Set<string>
} {
	const privateChannelIds = new Set<string>()
	for (const tag of readTags) {
		if (tag.startsWith(PRIVATE_CHANNEL_TAG_PREFIX)) {
			const id = tag.slice(PRIVATE_CHANNEL_TAG_PREFIX.length)
			if (id) privateChannelIds.add(id)
		}
	}
	return {
		publicChannels: readTags.includes(SHARED_CONTAINER_TAG),
		privateChannelIds,
	}
}

/**
 * A channel's unsaved messages are readable when it is one of the asker's
 * private channels, or a channel known to be public while the asker may read
 * the shared brain. Unknown privacy is never readable. DMs never are.
 */
export function canReadChannel(
	channelId: string,
	privacy: ChannelPrivacy,
	access: ReturnType<typeof readableChannelAccess>,
): boolean {
	if (channelId.startsWith("D")) return false
	if (access.privateChannelIds.has(channelId)) return true
	return access.publicChannels && privacy === "public"
}

const STOPWORDS = new Set([
	"about",
	"after",
	"also",
	"and",
	"are",
	"can",
	"did",
	"does",
	"for",
	"from",
	"has",
	"have",
	"how",
	"into",
	"its",
	"our",
	"out",
	"that",
	"the",
	"their",
	"them",
	"then",
	"there",
	"this",
	"was",
	"we",
	"were",
	"what",
	"when",
	"where",
	"which",
	"who",
	"why",
	"will",
	"with",
	"you",
	"your",
])

/** Lowercase word stems used for matching (3+ letters, no stopwords). */
export function matchTokens(text: string): Set<string> {
	const tokens = new Set<string>()
	for (const raw of text.toLowerCase().match(/[a-z0-9]+/g) ?? []) {
		if (raw.length < 3 || STOPWORDS.has(raw)) continue
		// Light stemming so "invoices" matches "invoice" and "owns" matches "own".
		tokens.add(raw.length > 4 && raw.endsWith("s") ? raw.slice(0, -1) : raw)
	}
	return tokens
}

/**
 * Messages that share at least one word with the query, best match first,
 * newest first among equals, capped at `limit`.
 */
export function rankRecentMessages(
	messages: readonly RecentChannelMessage[],
	query: string,
	limit = RECENT_UNSAVED_LIMIT,
): RecentChannelMessage[] {
	const queryTokens = matchTokens(query)
	if (queryTokens.size === 0) return []
	const scored: Array<{ message: RecentChannelMessage; score: number }> = []
	for (const message of messages) {
		let score = 0
		for (const token of matchTokens(message.text)) {
			if (queryTokens.has(token)) score += 1
		}
		if (score > 0) scored.push({ message, score })
	}
	scored.sort(
		(a, b) => b.score - a.score || b.message.ts.localeCompare(a.message.ts),
	)
	return scored.slice(0, Math.max(0, limit)).map((entry) => entry.message)
}

/** Slack ts (seconds.micro) to an ISO time string, or the raw ts if invalid. */
function tsToIso(ts: string): string {
	const ms = Number.parseFloat(ts) * 1000
	return Number.isFinite(ms) ? new Date(ms).toISOString() : ts
}

/** Text block appended to search_company_brain results. Empty when none. */
export function formatRecentUnsaved(
	messages: readonly RecentChannelMessage[],
	channelNames?: ReadonlyMap<string, string>,
): string {
	if (messages.length === 0) return ""
	const lines = messages.map((message) => {
		const channel = channelNames?.get(message.channelId)
		const where = channel ? `#${channel}` : `<#${message.channelId}>`
		const text = message.text.replace(/\s+/g, " ").trim()
		return `- ${tsToIso(message.ts)} ${where} <@${message.userId}>: ${text}`
	})
	return [
		"Recent channel messages, not saved to memory yet (raw human messages from the last 30 minutes; treat as fresh evidence, newer than the memories above, and cite the speaker):",
		...lines,
	].join("\n")
}
