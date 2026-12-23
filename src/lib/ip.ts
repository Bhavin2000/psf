/**
 * Headers that hold the visitor's address, best first. Behind Cloudflare, Fly only sees Cloudflare's own address,
 * so everyone would share one rate limit without the first one. It is trusted only once Cloudflare is set up.
 */
export const ipHeaders = [...(process.env.CF_ZONE_ID ? ["cf-connecting-ip"] : []), "fly-client-ip", "x-forwarded-for"];
export const visitorIp = (h: Headers) => ipHeaders.map((n) => h.get(n)?.split(",")[0]?.trim()).find(Boolean) ?? "local";
