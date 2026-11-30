// The page talks only to our Moost server (src/server/), in Atscript DB's REST protocol: no OData code ships to the
// browser. Atscript UI's tables and forms make a db-client Client for each URL; this one adds the app's fetch.
// Unbound operations are POST routes of the generated operations controller. https://db.atscript.dev/http/client
import { Client, ClientError, type AtscriptClientShape } from "@atscript/db-client";
import type { ODataCallAnswer, ODataOperationRef } from "@atscript/odata"; // types only
import type { TAtscriptAnnotatedType } from "@atscript/typescript/utils";
import { getDefaultClientFactory, setDefaultClientFactory } from "@atscript/ui";

import { serviceFetch } from "./lib/service";

setDefaultClientFactory((url, options) => new Client(url, { ...options, fetch: serviceFetch }));

/** The URL Atscript UI is given for an entity set: its controller on the server (src/server/controllers.ts), named
 *  by its type's @db.table. */
export const urlOf = (type: TAtscriptAnnotatedType) => `/api/roastery/${type.metadata.get("db.table")}`;

/** An entity set's client, typed by its type: filters, fields, rows and aggregates are checked against it. */
export const table = <T extends TAtscriptAnnotatedType & AtscriptClientShape>(type: T) => getDefaultClientFactory()<T>(urlOf(type));

/** Calls one of the service's unbound operations by its handle in the generated ops, which types its parameters and
 *  result; a refusal throws a ClientError, its messages by parameter. */
export async function callOperation<P, R>(op: ODataOperationRef<P, R>, params: NoInfer<P>): Promise<ODataCallAnswer<R>> {
  const res = await serviceFetch(`/api/roastery/ops/${op.operation}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(params) });
  const body = await res.json().catch(() => ({ message: res.statusText || `HTTP ${res.status}` })); // a proxy's error page
  if (!res.ok) throw new ClientError(res.status, body);
  return body;
}
