// Added by Nihal Mishra, 2026-11-01 (MARKEYE-169).
import { describe, expect, it } from "vitest"
import {
	canReadChannel,
	formatRecentUnsaved,
	matchTokens,
	mayBeMissingFromMemory,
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

describe("mayBeMissingFromMemory", () => {
	const now = 1_700_000_600_000
	it("includes messages newer than the observe cursor", () => {
		expect(
			mayBeMissingFromMemory(
				{ ts: "1700000500.000100", receivedAtMs: now - 60 * 60 * 1000 },
				"1700000400.000100",
				now,
			),
		).toBe(true)
	})

	it("includes saved messages received in the last 5 minutes", () => {
		expect(
			mayBeMissingFromMemory(
				{ ts: "1700000400.000100", receivedAtMs: now - 60 * 1000 },
				"1700000500.000100",
				now,
			),
		).toBe(true)
	})

	it("skips saved messages older than 5 minutes", () => {
		expect(
			mayBeMissingFromMemory(
				{ ts: "1700000000.000100", receivedAtMs: now - 6 * 60 * 1000 },
				"1700000500.000100",
				now,
			),
		).toBe(false)
	})
})

describe("matchTokens", () => {
	it("drops stopwords and short words and stems plurals", () => {
		expect([...matchTokens("When do client invoices go out?")]).toEqual([
			"client",
			"invoice",
		])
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
		expect(out).toContain("not saved to memory yet")
		expect(out).toContain("#company-brain <@U9>: Invoices go out on the 1st")
	})
})
