import type { ProfileBucketDef } from "@repo/db/schema/common"

// Company Brain memory-model config: the memory buckets offered to ingestion
// plus the per-scope entity context that steers tagged Slack memory ingestion.

/**
 * supermemory rejects container tag settings whose entityContext is longer
 * than this. Changed by Nihal Mishra, 2026-11-01: every builder below now
 * stays within it (the old shared context was about 2,700 characters).
 */
export const ENTITY_CONTEXT_MAX_CHARS = 1500

// Capture policy woven into every tag's entity context: infer from behaviour,
// decay-unless-reinforced, durable-vs-transient. Lives here, not org filterPrompt.
// Changed by Nihal Mishra, 2026-11-01: same rules, shorter wording.
export const BRAIN_CAPTURE_POLICY = [
	"Keep durable knowledge permanent: decisions and why, who owns what, commitments with status or blockers, status changes, settled answers to recurring questions, constraints.",
	"Infer from repeated behavior; it need not be stated.",
	"Give transient or low-confidence facts (current status, this week, live counts, one-off inferences) a forget horizon. When something recurs or is superseded (now, no longer, moved to), update the existing memory instead of adding a duplicate.",
	"Date time-bound facts as YYYY-MM-DD.",
	"Skip banter, secrets or credentials, and speculation.",
	"Never store live state a connected tool owns (PR or issue status, assignees, deploys, metrics, calendar, doc contents); fetch it live. Store it only when that tool is not connected.",
].join("\n")

const PERSON_TAG_RULE =
	"Save a fact mainly about one teammate with their person_<slack_user_id> tag."

function clip(text: string, max: number): string {
	if (text.length <= max) return text
	if (max <= 1) return ""
	return `${text.slice(0, max - 1).trimEnd()}…`
}

/** Longest org, domain, channel or member name used in a context line. */
const NAME_MAX_CHARS = 80

/** Caps a workspace name so it cannot push fixed rules past the limit. */
function nameLabel(text: string): string {
	return clip(text.trim(), NAME_MAX_CHARS)
}

/**
 * Joins entity context lines within ENTITY_CONTEXT_MAX_CHARS. Fixed lines are
 * kept whole; the one flexible line (free text from the workspace, such as the
 * company description or channel purpose) is shortened to fit.
 */
function fitEntityContext(
	lines: ReadonlyArray<string | { flex: string }>,
): string {
	const present = lines.filter((line) =>
		typeof line === "string" ? line.length > 0 : line.flex.length > 0,
	)
	const fixedChars = present.reduce<number>(
		(sum, line) => sum + (typeof line === "string" ? line.length : 0),
		0,
	)
	const separators = Math.max(present.length - 1, 0)
	const flexBudget = Math.max(
		ENTITY_CONTEXT_MAX_CHARS - fixedChars - separators,
		0,
	)
	const joined = present
		.map((line) => (typeof line === "string" ? line : clip(line.flex, flexBudget)))
		.filter(Boolean)
		.join("\n")
	return clip(joined, ENTITY_CONTEXT_MAX_CHARS)
}

export const BRAIN_MEMORY_BUCKETS: ProfileBucketDef[] = [
	{
		key: "preferences",
		description:
			"How someone likes to work and what they prefer — captured whether stated outright OR shown as a clear, repeated pattern in their work (e.g. consistently ships small PRs, wants designs before building, prefers async over meetings, reaches for tool X, likes terse updates). Infer freely from observed work when the pattern recurs — you do not need it stated; note when a preference is inferred rather than stated. Exclude one-off actions and single-instance guesses, momentary reactions, and gossip about other people.",
	},
	{
		key: "patterns",
		description:
			"Recurring ways this team or person operates — how work actually flows here: cadences and rituals, recurring processes, who tends to own or drive what, common workflows and handoffs. Capture a pattern once it shows up across multiple instances, not from a single occurrence. Exclude single-observation guesses (let them recur first) and transient blips.",
	},
	{
		key: "tasks",
		description:
			"Concrete work someone is doing, plans to do, or needs to do — active items, next steps, commitments, and their status or blockers (e.g. 'I'm on X', 'Y is blocked on Z', 'still need to finish W'). Exclude things merely mentioned in passing, long-closed items with no ongoing relevance, and vague aspirations.",
	},
]

export const BRAIN_SELF_BUCKETS: ProfileBucketDef[] = [
	{
		key: "voice",
		description:
			"How the agent should talk here: tone, register, formality, verbosity, warmth. The always-on baseline voice.",
	},
	{
		key: "social",
		description:
			"Humor register and playfulness that lands, and how opinionated to be. Capture the STYLE (e.g. dry deadpan about deploys), never a specific joke to replay.",
	},
	{
		key: "culture",
		description:
			"Team-level references, in-house vocabulary, running themes, and channel/thread etiquette that shape tone. Generalized across the team, never one person's habit.",
	},
	{
		key: "do_not",
		description:
			"Explicit style vetoes the team has stated or clearly signalled (e.g. 'no emoji', 'keep it short', 'stop summarizing my question').",
	},
	{
		key: "self_concept",
		description:
			"How the agent consistently describes itself and its role/boundaries here (e.g. 'the company brain; doesn't invent facts'). Keeps identity stable across turns.",
	},
	{
		key: "operating",
		description:
			"How the agent should OPERATE in this workspace given how the team works — durable workspace-level workflow facts that smooth the agent's trajectory (e.g. 'the team tracks work in Linear — check there for status/tasks', 'design lives in Figma', 'PRs go through GitHub'). Team-level operating context, not one person's habit and not company facts.",
	},
]

export function buildBrainSelfEntityContext(): string {
	return fitEntityContext([
		"This tag is the agent's own profile: how the company brain should talk AND operate in THIS workspace. It is about the AGENT, not the company or any person.",
		"Actively capture every durable style or operating fact you observe and classify it into exactly one of these buckets: voice, social, culture, do_not, self_concept, operating. Use ONLY those six — never the preferences bucket or any other; those do not apply to this tag. Do not skip style, instructional, or workflow content — recording how the agent should talk and operate is the entire purpose of this tag.",
		"Keep it a small, bounded profile, not a corpus: when new information refines or contradicts an existing style fact, update the existing memory rather than adding a parallel one.",
		"Only generalize to team-level style. Never store one person's individual preference here, company facts, anyone's personal information, or specific jokes — capture the humor STYLE, not the joke.",
	])
}

/** Shared Team Brain (`sm_org_shared`) entity context. */
export function buildBrainSharedEntityContext(params: {
	orgName: string
	domain?: string | null
	about?: string | null
}): string {
	// Changed by Nihal Mishra, 2026-11-01: shorter wording, fits the 1500 limit.
	const domain = params.domain?.trim()
	const header = `Organization: ${nameLabel(params.orgName)}${domain ? ` (${nameLabel(domain)})` : ""}. Shared Company Brain: this org's collective memory, fed from Slack.`
	const about = params.about?.trim()
	return fitEntityContext([
		header,
		{ flex: about ? `About: ${about}` : "" },
		"Scope memories to this org: its people, teams, projects, customers, decisions and product terms. Treat recurring names as this org's entities.",
		PERSON_TAG_RULE,
		"Hold ONE current answer per subject: when an owner, status, role or decision changes (new owner, handoff, now, no longer, moved to), update that memory (updates relation) instead of storing a parallel fact.",
		BRAIN_CAPTURE_POLICY,
	])
}

/** Personal-DM tag (`user_{userId}`) entity context. */
export function buildBrainPersonalEntityContext(params: {
	memberName?: string | null
}): string {
	const who = params.memberName?.trim()
		? nameLabel(params.memberName)
		: "this teammate"
	return fitEntityContext([
		`This is ${who}'s private memory, formed only from their direct messages with Company Brain.`,
		`Capture what helps serve ${who} personally: their preferences and working patterns, their tasks and next steps, and their working context.`,
		"Infer preferences and patterns from their behavior generously — you do not need them stated. Single-observation or low-confidence inferences should carry a short forget horizon so they fade unless they recur; when the same pattern shows up again, reinforce the existing memory. Real patterns survive, one-offs fade.",
		"Do NOT capture company-wide facts (those belong in the shared brain) or other people's private information. This memory is private to this person.",
	])
}

/** Private Slack channel tag (`slack_channel_{channelId}`) entity context. */
export function buildBrainPrivateChannelEntityContext(params: {
	channelName?: string | null
	purpose?: string | null
}): string {
	const label = params.channelName?.trim()
		? `the private channel #${nameLabel(params.channelName)}`
		: "this private channel"
	const purpose = params.purpose?.trim()
	return fitEntityContext([
		`This is ${label}.`,
		{ flex: purpose ? `Purpose: ${purpose}` : "" },
		"Capture company-relevant knowledge scoped to this channel's members and topics.",
		PERSON_TAG_RULE,
		"Do NOT leak this into the shared brain.",
		BRAIN_CAPTURE_POLICY,
	])
}
