// Added by Nihal Mishra, 2026-11-01 (MARKEYE-169). The quiet period before
// channel-observe saves new channel messages to memory. Upstream used a fixed
// 180 seconds; a shorter wait makes new facts recallable sooner, at the cost
// of more, smaller distill calls.

export const DEFAULT_OBSERVE_DELAY_SECONDS = 20
export const MIN_OBSERVE_DELAY_SECONDS = 5
export const MAX_OBSERVE_DELAY_SECONDS = 600

/**
 * CHANNEL_OBSERVE_DELAY_SECONDS as whole seconds, clamped; default when unset
 * or invalid. Accepts a number too, since a wrangler `vars` entry can arrive
 * as one.
 */
export function observeDelaySeconds(env?: {
	CHANNEL_OBSERVE_DELAY_SECONDS?: unknown
}): number {
	const raw = env?.CHANNEL_OBSERVE_DELAY_SECONDS
	let seconds: number
	if (typeof raw === "number") {
		seconds = raw
	} else if (typeof raw === "string" && raw.trim()) {
		seconds = Number(raw.trim())
	} else {
		return DEFAULT_OBSERVE_DELAY_SECONDS
	}
	if (!Number.isFinite(seconds)) return DEFAULT_OBSERVE_DELAY_SECONDS
	return Math.min(
		MAX_OBSERVE_DELAY_SECONDS,
		Math.max(MIN_OBSERVE_DELAY_SECONDS, Math.round(seconds)),
	)
}
