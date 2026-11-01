// Added by Nihal Mishra, 2026-11-01 (MARKEYE-172): one place for the product
// name people see in Slack, so a client install can rebrand by editing this file.

/** Product name shown in Slack, the setup page and OAuth consent screens. */
export const PRODUCT_NAME = "Slack Brain"

/** Name the bot uses for its own Slack account and saved memory. */
export const PRODUCT_ACCOUNT_LABEL = `${PRODUCT_NAME} account`

/** The product name as people type it to address the bot ("slack brain"). */
export const PRODUCT_ALIAS = PRODUCT_NAME.trim().toLowerCase()

/**
 * Product icon served by this deployment (`web/public/slack-brain-icon.png`), or
 * undefined when the public URL is not known yet.
 */
export function productIconUrl(publicUrl: string | undefined): string | undefined {
	const base = publicUrl?.trim().replace(/\/+$/, "")
	return base ? `${base}/slack-brain-icon.png` : undefined
}

/** This deployment's setup page, or undefined when the public URL is not known yet. */
export function productSetupUrl(publicUrl: string | undefined): string | undefined {
	const base = publicUrl?.trim().replace(/\/+$/, "")
	return base ? `${base}/setup` : undefined
}
