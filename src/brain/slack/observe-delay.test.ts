// Added by Nihal Mishra, 2026-11-01 (MARKEYE-169).
import { describe, expect, it } from "vitest"
import {
	DEFAULT_OBSERVE_DELAY_SECONDS,
	MAX_OBSERVE_DELAY_SECONDS,
	MIN_OBSERVE_DELAY_SECONDS,
	observeDelaySeconds,
} from "./observe-delay"

describe("observeDelaySeconds", () => {
	it("defaults when unset, blank or not a number", () => {
		expect(observeDelaySeconds()).toBe(DEFAULT_OBSERVE_DELAY_SECONDS)
		expect(observeDelaySeconds({})).toBe(DEFAULT_OBSERVE_DELAY_SECONDS)
		expect(observeDelaySeconds({ CHANNEL_OBSERVE_DELAY_SECONDS: " " })).toBe(
			DEFAULT_OBSERVE_DELAY_SECONDS,
		)
		expect(observeDelaySeconds({ CHANNEL_OBSERVE_DELAY_SECONDS: "soon" })).toBe(
			DEFAULT_OBSERVE_DELAY_SECONDS,
		)
	})

	it("accepts a number and ignores other types", () => {
		expect(observeDelaySeconds({ CHANNEL_OBSERVE_DELAY_SECONDS: 45 })).toBe(45)
		expect(observeDelaySeconds({ CHANNEL_OBSERVE_DELAY_SECONDS: true })).toBe(
			DEFAULT_OBSERVE_DELAY_SECONDS,
		)
		expect(observeDelaySeconds({ CHANNEL_OBSERVE_DELAY_SECONDS: Number.NaN })).toBe(
			DEFAULT_OBSERVE_DELAY_SECONDS,
		)
	})

	it("uses a valid value, rounded", () => {
		expect(observeDelaySeconds({ CHANNEL_OBSERVE_DELAY_SECONDS: "30" })).toBe(30)
		expect(observeDelaySeconds({ CHANNEL_OBSERVE_DELAY_SECONDS: "12.6" })).toBe(13)
	})

	it("clamps to the allowed range", () => {
		expect(observeDelaySeconds({ CHANNEL_OBSERVE_DELAY_SECONDS: "0" })).toBe(
			MIN_OBSERVE_DELAY_SECONDS,
		)
		expect(observeDelaySeconds({ CHANNEL_OBSERVE_DELAY_SECONDS: "99999" })).toBe(
			MAX_OBSERVE_DELAY_SECONDS,
		)
	})
})
