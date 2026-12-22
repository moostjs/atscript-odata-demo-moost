// What one visitor may ask of the server, counted in memory across every route: requests, and writes on their own, as the
// service gives all its clients one budget of writes. https://aooth.moost.org/moost/rate-limit
import { isIPv6, SocketAddress } from "node:net";
import { RateLimiter, RateLimitStoreMemory } from "@aooth/auth";
import { rateLimitInterceptors } from "@aooth/auth-moost";
import { useRequest } from "@wooksjs/event-http";

// Set TRUST_PROXY when running behind a reverse proxy: a visitor's address is then the one it names.
const { TRUST_PROXY } = process.env;
export const trustProxy = !TRUST_PROXY ? false : /^\d+$/.test(TRUST_PROXY) ? Number(TRUST_PROXY) : TRUST_PROXY;

/** An IPv4 address, or an IPv6 /64: the block a host is usually given. */
function visitor() {
  const ip = useRequest().getIp();
  if (!isIPv6(ip)) return ip;
  const [head, tail] = new SocketAddress({ address: ip, family: "ipv6" }).address.split("::"); // lower case, no zone
  const [first, last] = [head ? head.split(":") : [], tail ? tail.split(":") : []];
  return `${[...first, ...Array(8 - first.length - last.length).fill("0"), ...last].slice(0, 4).join(":")}::/64`;
}
/** The visitor of a write; a read counts nothing here. */
const writer = () => (["GET", "HEAD"].includes(useRequest().method ?? "") ? null : visitor());

const shared = { limiter: new RateLimiter({ store: new RateLimitStoreMemory({ maxEntries: 10_000 }) }), message: "Too many requests. Try again in {{delta}}." };

export const limits = [
  ...rateLimitInterceptors({ ...shared, id: "app", rules: ["40/1s", "600/1m"], key: visitor }), // a page load is a dozen calls
  ...rateLimitInterceptors({ ...shared, id: "app-writes", rules: ["60/1m"], key: writer }),
];
