// The page talks only to our Moost server (src/server/), in Atscript DB's REST protocol: no OData code ships to the
// browser. Atscript UI's tables and forms make a db-client Client for each URL; this one adds the app's fetch, and keeps
// the saved views of a table in the browser.
// https://db.atscript.dev/http/client
import { Client } from "@atscript/db-client";
import { operationsClient } from "@atscript/moost-odata/client";
import type { TAtscriptAnnotatedType } from "@atscript/typescript/utils";
import { getDefaultClientFactory, setDefaultClientFactory } from "@atscript/ui";

import { SAVED_VIEWS, SavedViewsClient } from "./lib/saved-views";
import { serviceFetch } from "./lib/service";

setDefaultClientFactory((url, options) =>
  url === SAVED_VIEWS ? new SavedViewsClient() : new Client(url, { ...options, fetch: serviceFetch }),
);

/** An entity set's or a view's URL, from its type's @db.table or @db.view: its controller on the server
 *  (src/server/controllers.ts). */
export const urlOf = (type: TAtscriptAnnotatedType) => `/api/roastery/${type.metadata.get("db.table") ?? type.metadata.get("db.view")}`;

/** An entity set's client, typed by its type: filters, fields, rows and aggregates are checked against it. */
export const client = <T extends TAtscriptAnnotatedType>(type: T) => getDefaultClientFactory()<T>(urlOf(type));

/** The unbound operations, POST routes of the server's operations controller: roasteryOps.call(ops.bestsellers,
 *  params), typed by the generated handle. A refusal throws a ClientError, its messages by parameter.
 *  https://odata.atscript.dev/guide/operations-server#from-a-moost-page */
export const roasteryOps = operationsClient("/api/roastery/ops", { fetch: serviceFetch });
