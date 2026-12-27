# Roastery: an Atscript UI app with a Moost server over an OData v4 service

Roastery is a coffee roaster's wholesale desk: an overview, coffees, orders with a page each, cafés, and sales as key
figures, charts and totals that the service adds up. Its screens are [Atscript UI](https://ui.atscript.dev) tables,
charts and forms. The page talks only to its own [Moost](https://moost.org) server, in Atscript DB's REST protocol, and
the server talks to an OData v4 service with [Atscript OData](https://odata.atscript.dev): one technical user, rules and
hooks of your own, no OData code in the page.

![The Coffees list, with the Sold column the server adds](.github/screenshot.png)

[Open the live app](https://moost.demo.odata.atscript.dev) · [Read the walkthrough](https://odata.atscript.dev/demo/moost)

## Run it

You need Node 22.12 or newer and pnpm 10 (`corepack enable` picks the version the repo pins).

```sh
pnpm install
pnpm dev
```

Open the URL Vite prints. Vite serves the page and runs the Moost server in the same process, under `/api`. The server
uses the public service at `https://demo.odata.atscript.dev/odata/v4/roastery`. Everyone shares its data, and it
resets every 30 minutes.
Its orders are draft-enabled, as in SAP CAP, and the server saves them like any other record.

## Two sample users

The menu in the header switches between two users. There is no sign-in: a cookie names the user, so anyone may be anyone.
`currentUser()` in `src/server/users.ts` is the one place to change: in your app it returns the signed-in user, for
example with [Aooth](https://aooth.moost.org/moost/auth-guard).

- **Marco, manager** (the default) sees and does everything.
- **Lena, sales Germany** works with the cafés in Germany, the orders that ship there and their items. She creates and
  edits them, and confirms, ships and cancels the orders. Coffees are read-only for her, and Sales adds up her orders
  only.

The rules are in one file, `src/server/rules.ts`, as hooks of [Moost DB](https://db.atscript.dev/http/customization) that
every controller takes. The page has no copy of them: it shows the buttons `/meta` offers the user. The service never
sees Marco or Lena, only the server's technical user. Sold and the bestsellers count every country's orders.

## What's where

| Path | Written by | What |
| --- | --- | --- |
| `atscript.config.ts` | you | Atscript's plugins; the OData plugin turns `src/generated/roastery.xml` into types and controller bases on every build |
| `src/generated/` | the tools | `roastery.xml` (the service's `$metadata`), `roastery.value-helps.json` (the language it was read in), `roastery.as` (the types), `roastery.model.gen.ts` (the service model and the operation handles), `roastery.controllers.gen.ts` (controller bases with the service's operations). Never edit these files: `pnpm generate` and the build write them |
| `src/model/roastery.ui.as` | you | `annotate` blocks over the generated types: column widths, the form grid, hidden fields, custom cells, and what the Sales page groups by and adds up. `Coffee`'s block is exported (`export annotate`), so `coffee-row.as` imports `Coffee` from here |
| `src/model/coffee-row.as` | you | the Sold column the server adds to Coffees, on a view of Coffees |
| `src/server/space.ts` | you | the service as an Atscript DB space, with the server's credentials |
| `src/server/controllers.ts` | you | one controller per entity set (Coffees' reads through its view and fills Sold), and the routes of the service's unbound operations |
| `src/server/users.ts`, `src/server/rules.ts` | you | the two sample users, and what each may see and do |
| `src/server/main.ts` | you | the Moost server: connects to the service, then registers the controllers and value-help sets |
| `src/server/limits.ts`, `src/server/logger.ts` | you | the requests and writes a visitor may make, and one log line per failed call |
| `src/ui/api.ts` | you | the page's side: entity set and view URLs under `/api`, and calls of the unbound operations |
| `src/ui/main.ts`, `src/ui/routes.ts`, `src/ui/screens/` | you | the page and its screens: one list screen for every entity set, the order page, the overview, and Sales with its [key figures](https://ui.atscript.dev/tables/kpis), [charts](https://ui.atscript.dev/tables/charts), [totals](https://ui.atscript.dev/tables/totals), an [Excel export](https://ui.atscript.dev/tables/export) and [saved views](https://ui.atscript.dev/tables/presets) |
| `src/ui/components/`, `src/ui/lib/` | you | the toolbar, the record form, the action bar, custom cells, toasts, the form dialog, the user menu, About; the guard of unsaved edits (`leave-guard.ts`), the keyboard focus (`focus.ts`), and the saved views of Sales, which stay in the visitor's browser (`saved-views.ts`) |
| `vite.config.ts` | you | the Vite plugins, Moost's among them |
| `uno.config.ts`, `src/ui/styles/app.css`, `public/` | you | the look: one palette on vunor, the fonts and the brand's images, and the layout |

Read the code in this order:

1. `atscript.config.ts`
2. `src/generated/`
3. `src/model/`
4. `src/server/space.ts`
5. `src/server/controllers.ts`
6. `src/server/users.ts` and `src/server/rules.ts`
7. `src/server/main.ts`
8. `src/ui/api.ts`
9. `src/ui/screens/`

The [walkthrough](https://odata.atscript.dev/demo/moost) goes through it with links to each guide page.

## Regenerate the models

```sh
pnpm generate
```

It saves the service's `$metadata` into `src/generated/` again, and Atscript regenerates the types and the controller
bases from it. Commit the changes.

## Your own service

1. Put its URL in the `generate` script of `package.json` and run `pnpm generate`.
2. Set `ODATA_URL` to it, and `ODATA_USER` and `ODATA_PASSWORD` to the server's credentials, in the shell or in
   `.env.local`:

   ```sh
   ODATA_URL=https://my-sap-host/sap/opu/odata/sap/ZMY_SERVICE_SRV/
   ODATA_USER=
   ODATA_PASSWORD=
   ```

3. List the entity sets the server writes in `writable` of `atscript.config.ts`, and declare their controllers in
   `src/server/controllers.ts`.
4. Write your own `annotate` blocks and screens for its types: these screens are for the Roastery's.

## Scripts

| Script | What it does |
| --- | --- |
| `pnpm dev` | the page and the server with hot reload |
| `pnpm generate` | saves the `$metadata` again and regenerates the types |
| `pnpm check` | type-checks the page and the server |
| `pnpm build` | builds the page into `dist/client/` and the server into `dist/server/` |

## License

MIT
