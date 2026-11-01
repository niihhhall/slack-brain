import { describe, expect, it } from "vitest"
import {
	DEFAULT_OPENROUTER_BASE_URL,
	openRouterBaseUrl,
	openRouterModelOverride,
} from "./openrouter-base-url"

describe("openRouterBaseUrl", () => {
	it("defaults to OpenRouter", () => {
		expect(openRouterBaseUrl()).toBe("https://openrouter.ai/api/v1")
		expect(openRouterBaseUrl({})).toBe(DEFAULT_OPENROUTER_BASE_URL)
	})

	it("honours overrides and trims trailing slashes", () => {
		expect(openRouterBaseUrl({ OPENROUTER_BASE_URL: "https://api.freerouter.com/v1" })).toBe(
			"https://api.freerouter.com/v1",
		)
		expect(openRouterBaseUrl({ OPENROUTER_BASE_URL: "https://api.freerouter.com/v1///" })).toBe(
			"https://api.freerouter.com/v1",
		)
	})

	it("ignores blank overrides", () => {
		expect(openRouterBaseUrl({ OPENROUTER_BASE_URL: "   " })).toBe(DEFAULT_OPENROUTER_BASE_URL)
	})
})

// Changed by Nihal Mishra, 2026-11-01: tests for OPENROUTER_MODEL.
describe("openRouterModelOverride", () => {
	it("returns undefined when unset, so per-model ids are used", () => {
		expect(openRouterModelOverride()).toBeUndefined()
		expect(openRouterModelOverride({})).toBeUndefined()
	})

	it("ignores blank values", () => {
		expect(openRouterModelOverride({ OPENROUTER_MODEL: "" })).toBeUndefined()
		expect(openRouterModelOverride({ OPENROUTER_MODEL: "   " })).toBeUndefined()
	})

	it("returns the trimmed model id when set", () => {
		expect(openRouterModelOverride({ OPENROUTER_MODEL: "google/gemma-4-26b-a4b-it:free" })).toBe(
			"google/gemma-4-26b-a4b-it:free",
		)
		expect(openRouterModelOverride({ OPENROUTER_MODEL: "  google/gemma-4-26b-a4b-it:free \n" })).toBe(
			"google/gemma-4-26b-a4b-it:free",
		)
	})
})
