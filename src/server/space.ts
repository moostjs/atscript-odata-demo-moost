// The OData service as an Atscript DB space: each entity set is a table, which the controllers serve. The server calls
// the service as one technical user of its own (ODATA_USER and ODATA_PASSWORD, from the environment), and the service
// never sees the people using the page. https://odata.atscript.dev/guide/server#the-space,
// https://odata.atscript.dev/guide/credentials-sessions
import "../model/roastery.ui.as"; // the app's annotate blocks, before the types are used
import { createODataSpace } from "@atscript/db-odata";
import { provideDbSpace } from "@atscript/moost-db";
import { basicAuth } from "@atscript/moost-odata";

import * as roastery from "../generated/roastery.as";
import { model } from "../generated/roastery.model.gen";

const { ODATA_URL, ODATA_USER, ODATA_PASSWORD } = process.env;

export const space = createODataSpace({
  baseUrl: ODATA_URL ?? "https://demo.odata.atscript.dev/odata/v4/roastery",
  model,
  types: roastery,
  init: ODATA_USER ? basicAuth({ user: ODATA_USER, password: ODATA_PASSWORD ?? "" }) : undefined,
});
provideDbSpace(space, "roastery"); // the generated types carry @db.space 'roastery'
