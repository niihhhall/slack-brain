// Added by Nihal Mishra, 2026-11-01 (MARKEYE-169). The quiet period before
// channel-observe saves new channel messages to memory. Upstream used a fixed
// 180 seconds; a shorter wait makes new facts recallable sooner, at the cost
// of more, smaller distill calls.

export const DEFAULT_OBSERVE_DELAY_SECONDS = 20
export const MIN_OBSERVE_DELAY_SECONDS = 5
export const MAX_OBSERVE_DELAY_SECONDS = 600

/** CHANNEL_OBSERVE_DELAY_SECONDS as whole seconds, clamped; default when unset or invalid. */
export function observeDelaySeconds(
	env?: Pick<Env, "CHANNEL_OBSERVE_DELAY_SECONDS">,
): number {
	const raw = env?.CHANNEL_OBSERVE_DELAY_SECONDS?.trim()
	if (!raw) return DEFAULT_OBSERVE_DELAY_SECONDS
	const seconds = Number(raw)
	if (!Number.isFinite(seconds)) return DEFAULT_OBSERVE_DELAY_SECONDS
	return Math.min(
		MAX_OBSERVE_DELAY_SECONDS,
		Math.max(MIN_OBSERVE_DELAY_SECONDS, Math.round(seconds)),
	)
}
