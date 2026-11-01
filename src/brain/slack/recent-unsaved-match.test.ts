// Added by Nihal Mishra, 2026-11-01 (MARKEYE-169).
import { describe, expect, it } from "vitest"
import {
	canReadChannel,
	formatRecentUnsaved,
	matchTokens,
	rankRecentMessages,
	readableChannelAccess,
	type RecentChannelMessage,
} from "./recent-unsaved-match"

const msg = (
	channelId: string,
	ts: string,
	text: string,
	userId = "U1",
): RecentChannelMessage => ({ channelId, ts, userId, text })

describe("readableChannelAccess and canReadChannel", () => {
	it("public channel scope reads known public channels only", () => {
		const access = readableChannelAccess(["sm_org_shared"])
		expect(canReadChannel("CPUB", "public", access)).toBe(true)
		expect(canReadChannel("CPRIV", "private", access)).toBe(false)
		expect(canReadChannel("CUNK", "unknown", access)).toBe(false)
	})

	it("private channel scope reads that channel plus public channels", () => {
		const access = readableChannelAccess([
			"sm_org_shared",
			"slack_channel_CPRIV",
		])
		expect(canReadChannel("CPRIV", "private", access)).toBe(true)
		expect(canReadChannel("CPRIV", "unknown", access)).toBe(true)
		expect(canReadChannel("COTHER", "private", access)).toBe(false)
		expect(canReadChannel("CPUB", "public", access)).toBe(true)
	})

	it("never reads DM channels", () => {
		const access = readableChannelAccess(["sm_org_shared", "slack_channel_D123"])
		expect(canReadChannel("D123", "private", access)).toBe(false)
	})

	it("an empty read surface reads nothing", () => {
		const access = readableChannelAccess([])
		expect(canReadChannel("CPUB", "public", access)).toBe(false)
	})
})

describe("matchTokens", () => {
	it("drops stopwords and short words and stems plurals", () => {
		expect([...matchTokens("When do client invoices go out?")]).toEqual([
			"client",
			"invoice",
		])
	})

	it("applies ASCII rules to English words inside mixed-script text", () => {
		const tokens = matchTokens("Invoicesを送る")
		expect(tokens.has("invoice")).toBe(true)
		expect(tokens.has("invoices")).toBe(false)
	})

	it("keeps words in non-Latin scripts", () => {
		// The word segmenter splits 請求書 into 請求 and 書; 請求 carries the match.
		expect(matchTokens("請求書 は 毎月 1日").has("請求")).toBe(true)
		expect(matchTokens("الفواتير الشهرية").has("الفواتير")).toBe(true)
	})
})

describe("rankRecentMessages in other scripts", () => {
	it("matches a Japanese query against a Japanese message", () => {
		const ranked = rankRecentMessages(
			[msg("C1", "1700000002.000100", "決定 請求書 は 毎月 1日 に 送る")],
			"請求書 は いつ",
		)
		expect(ranked).toHaveLength(1)
	})

	it("matches unspaced Japanese text", () => {
		const ranked = rankRecentMessages(
			[msg("C1", "1700000002.000100", "請求書は毎月1日に送る")],
			"請求書はいつ",
		)
		expect(ranked).toHaveLength(1)
	})
})

describe("rankRecentMessages", () => {
	const messages = [
		msg("C1", "1700000001.000100", "Lunch is at noon"),
		msg("C1", "1700000002.000100", "Decision: client invoices go out on the 1st. Owner: Nihal."),
		msg("C2", "1700000003.000100", "Invoice template updated"),
	]

	it("keeps only matching messages, best match first", () => {
		const ranked = rankRecentMessages(messages, "When do client invoices go out?")
		expect(ranked.map((m) => m.ts)).toEqual([
			"1700000002.000100",
			"1700000003.000100",
		])
	})

	it("returns nothing when the query has no useful words", () => {
		expect(rankRecentMessages(messages, "what is it?")).toEqual([])
	})

	it("respects the limit", () => {
		expect(rankRecentMessages(messages, "invoice", 1)).toHaveLength(1)
	})
})

describe("formatRecentUnsaved", () => {
	it("is empty when there are no messages", () => {
		expect(formatRecentUnsaved([])).toBe("")
	})

	it("lists channel, speaker and text", () => {
		const out = formatRecentUnsaved(
			[msg("C1", "1700000002.000100", "Invoices go out on the 1st", "U9")],
			new Map([["C1", "company-brain"]]),
		)
		expect(out).toContain("may not be in memory yet")
		expect(out).toContain("#company-brain <@U9>: Invoices go out on the 1st")
	})
})
