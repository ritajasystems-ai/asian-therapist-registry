// Environment for the Ritaja link. Every link feature fails closed when this is null.

export type RitajaConfig = { baseUrl: string; secret: string };

export const MIN_SECRET_LENGTH = 24;

export function parseConfig(rawBase: string | undefined, rawSecret: string | undefined): RitajaConfig | null {
  const secret = (rawSecret ?? "").trim();
  if (secret.length < MIN_SECRET_LENGTH) return null;
  let url: URL;
  try {
    url = new URL((rawBase ?? "").trim());
  } catch {
    return null;
  }
  const localDev = url.protocol === "http:" && url.hostname === "localhost";
  if (url.protocol !== "https:" && !localDev) return null;
  if (url.username || url.password) return null;
  return { baseUrl: `${url.protocol}//${url.host}`, secret };
}

export function getRitajaConfig(): RitajaConfig | null {
  return parseConfig(process.env.RITAJA_BASE_URL, process.env.RITAJA_LINK_SECRET);
}

export function isRitajaConfigured(): boolean {
  return getRitajaConfig() !== null;
}
