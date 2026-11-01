// Changed by Nihal Mishra, 2026-11-01 (MARKEYE-172): welcome and goodbye use the
// product name from src/config/brand.ts. Removed supermemory's unused beta
// shutdown notice, which pointed users at supermemory's console and support.
import { PRODUCT_NAME } from "../../config/brand"

export const COMPANY_BRAIN_HOME_WELCOME_VERSION = 2

function installerFirstName(value: string | null | undefined): string | null {
	const firstName = value
		?.replace(/[<>&\r\n]/g, " ")
		.replace(/\s+/g, " ")
		.trim()
		.split(" ")[0]
	return firstName?.slice(0, 80) || null
}

export function companyBrainHomeWelcomeMessages(args: {
	adminName?: string | null
}): string[] {
	const adminName = installerFirstName(args.adminName)
	const thanks = adminName
		? `_Thanks for bringing me in, ${adminName}._`
		: "_Thanks for bringing me in._"

	return [
		[
			`👋 *I'm ${PRODUCT_NAME}, your team's memory in Slack.*`,
			"Ask me what's going on, where something stands, or what the team decided — in here, any channel I'm in, or by DM.",
			thanks,
		].join("\n"),
	]
}

// Customer-initiated; DMs the bot sent cannot be unsent, so the channel is the only goodbye.
export function companyBrainDisconnectMessage(): string {
	return [
		`*${PRODUCT_NAME} has been disconnected from this workspace.*`,
		"I won't reply here, in other channels, or in DMs anymore. This channel stays, along with everything already in it.",
		`Reinstall from ${PRODUCT_NAME} settings if you want me back.`,
	].join("\n")
}
