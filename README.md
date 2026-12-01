# Roastery: an Atscript UI app with a Moost server over an OData v4 service

Roastery is a coffee roaster's wholesale desk: an overview, coffees, orders with a page each, and cafés. Its screens
are [Atscript UI](https://ui.atscript.dev) tables and forms. The page talks only to its own [Moost](https://moost.org)
server, in Atscript DB's REST protocol, and the server talks to an OData v4 service with
[Atscript OData](https://odata.atscript.dev): one technical user, rules and hooks of your own, no OData code in the
page.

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

## Use a local service

Run [the Roastery service](https://github.com/moostjs/atscript-odata-demo-service) on your machine, then point the
server at it:

```sh
ODATA_URL=http://localhost:4010/odata/v4/roastery pnpm dev
```

Or put the settings in `.env.local`:

```sh
ODATA_URL=http://localhost:4010/odata/v4/roastery
# the server's credentials for your own service; the Roastery service needs none
ODATA_USER=
ODATA_PASSWORD=
```

It is the same service, so nothing is regenerated.

## What's where

| Path | Written by | What |
| --- | --- | --- |
| `atscript.config.ts` | you | Atscript's plugins; the OData plugin turns `src/generated/roastery.xml` into types and controller bases on every build |
| `src/generated/` | the tools | `roastery.xml` (the service's `$metadata`), `roastery.value-helps.json` (the language it was read in), `roastery.as` (the types), `roastery.model.gen.ts` (the service model and the operation handles), `roastery.controllers.gen.ts` (controller bases with the service's operations). Never edit these files: `pnpm generate` and the build write them |
| `src/model/roastery.ui.as` | you | `annotate` blocks over the generated types: column widths, the form grid, hidden fields, custom cells |
| `src/model/coffee-row.as` | you | the Sold column the server adds to Coffees, on a view of Coffees |
| `src/server/space.ts` | you | the service as an Atscript DB space, with the server's credentials |
| `src/server/controllers.ts` | you | one controller per entity set (Coffees' reads through its view and fills Sold), and the routes of the service's unbound operations |
| `src/server/main.ts` | you | the Moost server: connects to the service, then registers the controllers, rate limits and value-help sets |
| `src/ui/api.ts` | you | the page's side: entity set and view URLs under `/api`, and calls of the unbound operations |
| `src/ui/main.ts`, `src/ui/routes.ts`, `src/ui/screens/` | you | the page and its screens: one list screen for every entity set, the order page, the overview |
| `src/ui/components/`, `src/ui/lib/` | you | the toolbar, the record form, the action bar, custom cells, toasts, the form dialog, About |
| `vite.config.ts` | you | the Vite plugins, Moost's among them |
| `uno.config.ts`, `src/ui/styles/app.css`, `public/` | you | the look: one palette on vunor, the fonts and the brand's images, and the layout |

Read the code in this order:

1. `atscript.config.ts`
2. `src/generated/`
3. `src/model/`
4. `src/server/space.ts`
5. `src/server/controllers.ts`
6. `src/server/main.ts`
7. `src/ui/api.ts`
8. `src/ui/screens/`

The [walkthrough](https://odata.atscript.dev/demo/moost) goes through it with links to each guide page.

## Regenerate the models

```sh
pnpm generate
```

It saves the service's `$metadata` into `src/generated/` again, and Atscript regenerates the types and the controller
bases from it. Commit the changes.

## Your own service

1. Put its URL in the `generate` script of `package.json` and run `pnpm generate`.
2. Set `ODATA_URL` to it, and `ODATA_USER` and `ODATA_PASSWORD` to the server's credentials.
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

`pnpm check` prints four warnings that an `annotate` block "applies only in builds including this file". They are
expected: the generated `roastery.as` cannot import your blocks, so `src/server/space.ts` imports them before the
types are used.

## License

MIT
