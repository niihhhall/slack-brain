// Added by Nihal Mishra, 2026-11-01 (MARKEYE-168).
import { describe, expect, it } from "vitest"
import { dreamingMode } from "./dreaming"

describe("dreamingMode", () => {
	it("passes the supported modes through", () => {
		expect(dreamingMode("instant")).toBe("instant")
		expect(dreamingMode("dynamic")).toBe("dynamic")
		expect(dreamingMode(" Instant ")).toBe("instant")
	})

	it("treats true as instant", () => {
		expect(dreamingMode(true)).toBe("instant")
	})

	it("sends nothing for unset, false or unknown values", () => {
		expect(dreamingMode(undefined)).toBeUndefined()
		expect(dreamingMode(false)).toBeUndefined()
		expect(dreamingMode("")).toBeUndefined()
		expect(dreamingMode("later")).toBeUndefined()
	})
})
