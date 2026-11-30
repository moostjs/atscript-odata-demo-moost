// The Moost server: Atscript DB's REST endpoints under /api for the page, OData v4 calls to the service behind them.
// The order matters: connect to the service, then register the controllers, then app.init() creates them.
// https://odata.atscript.dev/guide/server#connecting
import { setTimeout as sleep } from "node:timers/promises";
import { inspect } from "node:util";
import { RateLimiter, RateLimitStoreMemory } from "@aooth/auth";
import { rateLimitInterceptors } from "@aooth/auth-moost";
import { valueHelpControllers } from "@atscript/moost-odata";
import { MoostHttp } from "@moostjs/event-http";
import { Moost } from "moost";

import { OperationsController, own } from "./controllers";
import { space } from "./space";

// Read the live $metadata before app.init(): the generated types follow the running service. The service may not
// answer yet when the server starts: try for 30 seconds.
for (let attempt = 1; ; attempt++) {
  const error = await space.connect().then(() => undefined, (failure: unknown) => failure);
  if (!error) break;
  if (attempt === 30) throw error;
  await sleep(1000);
}

// A warning or an error (Moost DB logs each failed call to the service) as one line, without its stack
const textOf = (arg: unknown) => (arg instanceof Error ? `${arg.name}: ${arg.message}` : typeof arg === "string" ? arg : inspect(arg, { depth: 1, breakLength: Infinity }));
const line = (...args: unknown[]) => console.error(args.map(textOf).join(" "));
const silent = () => {};
const logger = { error: line, warn: line, log: line, info: line, debug: silent, trace: silent };
// TRUST_PROXY: set when running behind a reverse proxy, as its hop count or its addresses; the rate limits then
// count each visitor by the address the proxy names. Unset, the client is the socket peer.
const { TRUST_PROXY } = process.env;
const trustProxy = !TRUST_PROXY ? false : /^\d+$/.test(TRUST_PROXY) ? Number(TRUST_PROXY) : TRUST_PROXY;
// disableDuplicatePath: app.init() refuses a path registered twice instead of keeping both
const http = new MoostHttp({ trustProxy, router: { disableDuplicatePath: true }, logger });

const app = new Moost();
// One request budget per visitor across every route (a page load is a dozen calls), counted in memory.
// https://aooth.moost.org/moost/rate-limit
const limiter = new RateLimiter({ store: new RateLimitStoreMemory({ maxEntries: 10_000 }) });
const message = "Too many requests. Try again in {{delta}}.";
app.applyGlobalInterceptors(...rateLimitInterceptors({ limiter, rules: ["40/1s", "600/1m"], id: "app", message }));
app.adapter(http).listen(); // @moostjs/vite serves it: inside Vite in development, on PORT and HOST when built
app.registerControllers(
  ...own,
  OperationsController,
  // Read-only controllers for the code lists the forms and filters pick from (/api/roastery/Countries, …):
  // a value help appears only where its target set has a URL. https://odata.atscript.dev/guide/server#value-help-controllers
  ...valueHelpControllers(space, { prefix: "api", own }),
);
await app.init();
