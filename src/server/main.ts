// The Moost server: Atscript DB's REST endpoints under /api for the page, OData v4 calls to the service behind them.
// The order matters: connect to the service, then register the controllers, then app.init() creates them.
// https://odata.atscript.dev/guide/server#connecting
import { setTimeout as sleep } from "node:timers/promises";

import { valueHelpControllers } from "@atscript/moost-odata";
import { MoostHttp } from "@moostjs/event-http";
import { Moost } from "moost";

import { OperationsController, own } from "./controllers";
import { limits, trustProxy } from "./limits";
import { logger } from "./logger";
import { space } from "./space";
import { MeController } from "./users";

// Read the live $metadata before app.init(): the generated types follow the running service. The service may not
// answer yet when the server starts: try for 30 seconds.
for (let attempt = 1; ; attempt++) {
  try {
    await space.connect();
    break;
  } catch (error) {
    if (attempt === 30) throw error;
    await sleep(1000);
  }
}

// disableDuplicatePath: app.init() refuses a path registered twice instead of keeping both
const http = new MoostHttp({ trustProxy, router: { disableDuplicatePath: true }, logger });

const app = new Moost();
app.applyGlobalInterceptors(...limits); // of requests and writes, per visitor (limits.ts)
app.adapter(http);
app.registerControllers(
  ...own,
  OperationsController,
  MeController,
  // Read-only controllers for the code lists the forms and filters pick from (/api/roastery/Countries, …):
  // a value help appears only where its target set has a URL. https://odata.atscript.dev/guide/server#value-help-controllers
  ...valueHelpControllers(space, { prefix: "api", own }),
);
await app.init();
await http.listen(); // @moostjs/vite serves it: inside Vite in development, from dist/server when built
