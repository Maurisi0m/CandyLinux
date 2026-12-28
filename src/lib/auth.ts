import crypto from "crypto";
import { cookies } from "next/headers";

export const PANEL_COOKIE_NAME = "candy_panel_session";

function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || "CandyOG";
}

function getSessionSecret(): string {
  return process.env.SESSION_SECRET || "candy-linux-panel-secret-v1-local";
}

export function verifyPassword(input: string): boolean {
  const expected = getAdminPassword();
  const a = Buffer.from(input.trim(), "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function createSessionToken(): string {
  const issuedAt = Date.now().toString();
  const payload = `candy_ok:${issuedAt}`;
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("hex");
  return `${payload}:${sig}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split(":");
  if (parts.length !== 3) return false;
  const [prefix, issuedAt, sig] = parts;
  if (prefix !== "candy_ok") return false;
  const ts = Number(issuedAt);
  if (!Number.isFinite(ts)) return false;
  // Valid for 14 days
  const maxAgeMs = 14 * 24 * 60 * 60 * 1000;
  if (Date.now() - ts > maxAgeMs) return false;

  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(`${prefix}:${issuedAt}`)
    .digest("hex");

  const a = Buffer.from(sig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function isPanelAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(PANEL_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}
