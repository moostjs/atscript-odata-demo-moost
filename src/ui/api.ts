// The page talks only to our Moost server (src/server/), in Atscript DB's REST protocol: no OData code ships to the
// browser. Atscript UI's tables and forms make a db-client Client for each URL; this one adds the app's fetch.
// Unbound operations are POST routes of the generated operations controller. https://db.atscript.dev/http/client
import { Client, ClientError } from "@atscript/db-client";
import { setDefaultClientFactory } from "@atscript/ui";

import { serviceFetch } from "./lib/service";

setDefaultClientFactory((url, options) => new Client(url, { ...options, fetch: serviceFetch }));

/** The URL Atscript UI is given for an entity set: its controller on the server (src/server/controllers.ts). */
export const setUrl = (set: string) => `/api/roastery/${set}`;

/** Calls one of the service's unbound operations; a refusal throws a ClientError, its messages by parameter. */
export async function callOperation(name: string, params: Record<string, unknown>): Promise<any> {
  const res = await serviceFetch(`/api/roastery/ops/${name}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(params) });
  const body = await res.json().catch(() => ({ message: res.statusText || `HTTP ${res.status}` })); // a proxy's error page
  if (!res.ok) throw new ClientError(res.status, body);
  return body;
}
