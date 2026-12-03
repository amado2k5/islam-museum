// Mirror of scripts/research/safe_slug.py: never mint an id whose slug is a Windows device name (laptop lane, 3 Dec 2026).
// safeSlug("con") -> "con-x"; safeSlug("nul", "lamta") -> "nul-lamta"; any other slug is returned unchanged.
// Keep the plain slug as an alias of the entity so the real-world name still resolves (docs/agents/workflow.md).
const RESERVED = /^(con|prn|aux|nul|com[0-9¹²³]|lpt[0-9¹²³])$/i;

export function isReserved(slug: string): boolean {
  return RESERVED.test(slug.split(".")[0]);
}

export function safeSlug(slug: string, qualifier = "x"): string {
  return isReserved(slug) ? `${slug}-${qualifier}` : slug;
}
