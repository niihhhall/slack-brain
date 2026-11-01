// Added by Nihal Mishra, 2026-11-01: entity contexts must fit supermemory's limit.
import { describe, expect, it } from "vitest"
import {
	buildBrainPersonalEntityContext,
	buildBrainPrivateChannelEntityContext,
	buildBrainSelfEntityContext,
	buildBrainSharedEntityContext,
	ENTITY_CONTEXT_MAX_CHARS,
} from "./profile-config"

const LONG = "x".repeat(5000)

describe("entity contexts fit supermemory's limit", () => {
	it("keeps every builder within the limit for normal input", () => {
		const outputs = [
			buildBrainSelfEntityContext(),
			buildBrainSharedEntityContext({ orgName: "Markeye", domain: "markeye.com" }),
			buildBrainPersonalEntityContext({ memberName: "Nihal" }),
			buildBrainPrivateChannelEntityContext({ channelName: "sales-dep" }),
		]
		for (const output of outputs) {
			expect(output.length).toBeLessThanOrEqual(ENTITY_CONTEXT_MAX_CHARS)
		}
	})

	it("shortens a long company description but keeps the rules", () => {
		const output = buildBrainSharedEntityContext({
			orgName: "Markeye",
			domain: "markeye.com",
			about: LONG,
		})
		expect(output.length).toBeLessThanOrEqual(ENTITY_CONTEXT_MAX_CHARS)
		expect(output).toContain("About: x")
		expect(output).toContain("Hold ONE current answer per subject")
		expect(output).toContain("Never store live state a connected tool owns")
	})

	it("shortens a long channel purpose but keeps the privacy rule", () => {
		const output = buildBrainPrivateChannelEntityContext({
			channelName: "sales-dep",
			purpose: LONG,
		})
		expect(output.length).toBeLessThanOrEqual(ENTITY_CONTEXT_MAX_CHARS)
		expect(output).toContain("Do NOT leak this into the shared brain.")
	})

	it("stays within the limit even for very long names", () => {
		expect(
			buildBrainSharedEntityContext({ orgName: LONG, about: LONG }).length,
		).toBeLessThanOrEqual(ENTITY_CONTEXT_MAX_CHARS)
		expect(
			buildBrainPersonalEntityContext({ memberName: LONG }).length,
		).toBeLessThanOrEqual(ENTITY_CONTEXT_MAX_CHARS)
	})

	it("leaves out the About line when there is no description", () => {
		const output = buildBrainSharedEntityContext({ orgName: "Markeye" })
		expect(output).not.toContain("About:")
		expect(output.startsWith("Organization: Markeye.")).toBe(true)
	})
})
