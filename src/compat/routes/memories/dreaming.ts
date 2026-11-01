// Added by Nihal Mishra, 2026-11-01: callers asked for `dreaming` but it was
// never sent, so supermemory used its default batched mode and new memories
// took many minutes to become searchable (MARKEYE-168).

/** supermemory's memory extraction modes for a document write. */
export type DreamingMode = "instant" | "dynamic"

/**
 * Normalizes a caller's `dreaming` option into the value supermemory accepts.
 * `true` means "instant". Anything unknown (or `false`) sends nothing, which
 * leaves supermemory on its default.
 */
export function dreamingMode(
	value: string | boolean | undefined,
): DreamingMode | undefined {
	if (value === true) return "instant"
	if (typeof value !== "string") return undefined
	const mode = value.trim().toLowerCase()
	return mode === "instant" || mode === "dynamic" ? mode : undefined
}
