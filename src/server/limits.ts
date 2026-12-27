// What one visitor may ask of the server, counted in memory across every route: requests, and writes on their own, as the
// service gives all its clients one budget of writes. https://aooth.moost.org/moost/rate-limit
import { ipNetwork, RateLimiter, RateLimitStoreMemory } from "@aooth/auth";
import { rateLimitInterceptors } from "@aooth/auth-moost";
import { useRequest } from "@wooksjs/event-http";

// Set TRUST_PROXY when running behind a reverse proxy: a visitor's address is then the one it names.
const { TRUST_PROXY } = process.env;
export const trustProxy = !TRUST_PROXY ? false : /^\d+$/.test(TRUST_PROXY) ? Number(TRUST_PROXY) : TRUST_PROXY;

/** An IPv4 address, or an IPv6 /64: the block a host is usually given. */
const visitor = () => ipNetwork(useRequest().getIp());
/** The visitor of a write; a read counts nothing here. */
const writer = () => (["GET", "HEAD"].includes(useRequest().method ?? "") ? null : visitor());

const shared = { limiter: new RateLimiter({ store: new RateLimitStoreMemory({ maxEntries: 10_000 }) }), message: "Too many requests. Try again in {{delta}}." };

export const limits = [
  // a page load is a dozen calls; opening or exporting all groups of Sales asks once for each group
  ...rateLimitInterceptors({ ...shared, id: "app", rules: ["100/1s", "600/1m"], key: visitor }),
  ...rateLimitInterceptors({ ...shared, id: "app-writes", rules: ["60/1m"], key: writer }),
];
