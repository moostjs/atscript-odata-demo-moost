// Atscript for this app: TypeScript output, the db and ui annotations the generated types use, and the OData plugin,
// which turns the saved $metadata in src/generated/ into types on every build. `pnpm generate` saves it again from
// the live service. https://odata.atscript.dev/guide/generating-models
import { defineConfig } from "@atscript/core";
import dbPlugin from "@atscript/db/plugin";
import odataPlugin from "@atscript/odata/plugin";
import ts from "@atscript/typescript";
import uiPlugin from "@atscript/ui/plugin";

export default defineConfig({
  rootDir: "src",
  plugins: [
    ts(),
    dbPlugin(),
    uiPlugin(),
    odataPlugin({
      services: [
        {
          name: "roastery",
          metadata: "generated/roastery.xml",
          // The server's controller bases with the service's operations, for the sets it writes
          // (src/generated/roastery.controllers.gen.ts). https://odata.atscript.dev/guide/operations-server#the-controllers-module
          controllers: { writable: ["Coffees", "Cafes", "Orders", "OrderItems"] },
        },
      ],
    }),
  ],
});
