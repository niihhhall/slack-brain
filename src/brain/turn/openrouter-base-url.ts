export const DEFAULT_OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1"

/**
 * Base URL for OpenRouter-compatible chat requests.
 *
 * Set OPENROUTER_BASE_URL to point at any OpenAI-compatible router instead
 * (e.g. a FreeRouter key at "https://api.freerouter.com/v1"). Model ids stay
 * in `vendor/model` form; a compatible router forwards them upstream.
 */
export function openRouterBaseUrl(env?: Pick<Env, "OPENROUTER_BASE_URL">): string {
	const override = env?.OPENROUTER_BASE_URL?.trim()
	if (override) return override.replace(/\/+$/, "")
	return DEFAULT_OPENROUTER_BASE_URL
}

/**
 * Model id for every OpenRouter-compatible call, when OPENROUTER_MODEL is set
 * (e.g. "google/gemma-4-26b-a4b-it:free"). Unset or blank keeps the per-model
 * `vendor/model` ids. Changed by Nihal Mishra, 2026-11-01.
 */
export function openRouterModelOverride(
	env?: Pick<Env, "OPENROUTER_MODEL">,
): string | undefined {
	return env?.OPENROUTER_MODEL?.trim() || undefined
}
