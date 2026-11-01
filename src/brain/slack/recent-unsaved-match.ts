// Added by Nihal Mishra, 2026-11-01 (MARKEYE-169). Pure helpers for adding
// recent human channel messages to memory search, because a fresh message
// can take from seconds to many minutes to become a searchable memory.
// No imports, so the privacy and matching rules are unit testable.

/** supermemory container tag of the shared Team Brain (public channels). */
export const SHARED_CONTAINER_TAG = "sm_org_shared"
const PRIVATE_CHANNEL_TAG_PREFIX = "slack_channel_"

/**
 * How far back recent messages come from. Every message in this window is
 * eligible whether or not channel-observe saved it already: a saved document
 * can still be queued in supermemory for minutes.
 */
export const RECENT_UNSAVED_WINDOW_MS = 30 * 60 * 1000
/** Most recent messages added to one search result. */
export const RECENT_UNSAVED_LIMIT = 15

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

const wordSegmenter: Intl.Segmenter | undefined =
	typeof Intl !== "undefined" && typeof Intl.Segmenter === "function"
		? new Intl.Segmenter(undefined, { granularity: "word" })
		: undefined

/**
 * Splits a non-ASCII run into words. Japanese and Chinese do not put spaces
 * between words, so a run like 請求書はいつ is segmented. Without
 * Intl.Segmenter the whole run stays one word.
 */
function segmentWords(run: string): string[] {
	if (!wordSegmenter) return [run]
	const words: string[] = []
	for (const part of wordSegmenter.segment(run)) {
		if (part.isWordLike) words.push(part.segment)
	}
	return words.length ? words : [run]
}

/**
 * Lowercase word stems used for matching, in any script. ASCII words need 3+
 * characters and skip stopwords; words in other scripts (Japanese, Arabic and
 * so on) are segmented and need 2+ characters, since they are often short.
 */
function addToken(tokens: Set<string>, word: string): void {
	if (/^[a-z0-9]+$/.test(word)) {
		if (word.length < 3 || STOPWORDS.has(word)) return
		// Light stemming so "invoices" matches "invoice".
		tokens.add(word.length > 4 && word.endsWith("s") ? word.slice(0, -1) : word)
		return
	}
	if (Array.from(word).length >= 2) tokens.add(word)
}

export function matchTokens(text: string): Set<string> {
	const tokens = new Set<string>()
	for (const raw of text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []) {
		if (/^[a-z0-9]+$/.test(raw)) {
			addToken(tokens, raw)
			continue
		}
		// Mixed runs like "invoicesを送る": each segmented word gets the rules
		// for its own script.
		for (const word of segmentWords(raw)) addToken(tokens, word)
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
		"Recent channel messages, may not be in memory yet (raw human messages from the last 30 minutes; treat as fresh evidence, newer than the memories above, and cite the speaker):",
		...lines,
	].join("\n")
}
