// The screens. A list screen is one component, configured per entity set.
import type { TAtscriptAnnotatedType } from "@atscript/typescript/utils";
import type { LocalRowAction, RowActionsConfig } from "@atscript/vue-table";
import type { RouteRecordRaw } from "vue-router";

import * as roastery from "../generated/roastery.as";
import { ops } from "../generated/roastery.model.gen";
import { CoffeeRow } from "../model/coffee-row.as";
import { roasteryOps } from "./api";
import { openDialog } from "./lib/dialog";
import { me } from "./lib/me";
import { toast } from "./lib/toasts";
import ListScreen from "./screens/ListScreen.vue";
import NotFoundScreen from "./screens/NotFoundScreen.vue";
import OrderScreen from "./screens/OrderScreen.vue";
import OverviewScreen from "./screens/OverviewScreen.vue";
import SalesScreen from "./screens/SalesScreen.vue";

/** A list screen. Its field names are checked against R, the type of its rows. */
export interface ListConfig<R = Record<string, unknown>> {
  path: string;
  /** The entity set's type, or a view's (a type whose rows are R), which gives its URL. */
  type: TAtscriptAnnotatedType & (new () => R);
  title: string;
  lead: string;
  /** One record, in a sentence: "coffee". */
  item: string;
  /** The field that names a record in the side sheet. */
  name: keyof R;
  /** Columns shown at first (the rest are in Columns), and the filters shown at first. */
  columns: (keyof R)[];
  filters: (keyof R)[];
  /** How the list is sorted at first (as the service sends it when not set). */
  sorters?: { field: keyof R; direction: "asc" | "desc" }[];
  /** A record opens on its own page (`<path>/:id`) instead of the side sheet. */
  page?: boolean;
  /** The rows' menu: the service's actions, and our own after them (`extra`). */
  rowActions?: RowActionsConfig;
  /** The coffee bag's art beside the sheet's title (components/LabelArt.vue). */
  art?: boolean;
  /** Rows read per call as the table scrolls (Atscript UI's default when not set). */
  blockSize?: number;
}

/** "Receive beans…" on a coffee: an `extra` row action over the service's unbound action receiveBeans, its
 *  parameters in a dialog, posted to the server's operations route (a message the service puts on a parameter
 *  lands on its field). Only a manager has it. https://odata.atscript.dev/guide/operations-server#calling-them */
const receiveBeans: LocalRowAction = {
  name: "receiveBeans",
  label: "Receive beans…",
  enabled: () => me.value?.user.role === "manager",
  onInvoke: (row) =>
    openDialog({
      title: `Receive beans · ${row.name}`,
      submitText: "Receive",
      type: roastery.receiveBeansParams,
      data: { coffee: Number(row.ID) },
      async submit(params) {
        toast("good", "Receive beans", (await roasteryOps.call(ops.receiveBeans, params)).message);
      },
    }),
};

// Coffees with Sold, the column the server adds (src/model/coffee-row.as)
const coffees: ListConfig<CoffeeRow> = {
  path: "/coffees",
  type: CoffeeRow,
  title: "Coffees",
  lead: "Green-coffee lots on sale to cafés, by the kilo.",
  item: "coffee",
  name: "name",
  columns: ["ID", "origin_code", "process_code", "roastLevel", "score", "price", "stockKg", "soldKg"],
  filters: ["origin_code", "process_code", "active"],
  art: true,
  rowActions: { extra: [receiveBeans] },
};

const orders: ListConfig<roastery.Order> = {
  path: "/orders",
  type: roastery.Order,
  title: "Orders",
  lead: "Cafés' orders: confirm them, ship them, or cancel them.",
  item: "order",
  name: "ID",
  columns: ["ID", "status_code", "cafe_ID", "country_code", "orderDate", "deliveryDate", "total"],
  filters: ["status_code", "country_code", "cafe_ID", "orderDate"],
  sorters: [{ field: "ID", direction: "desc" }], // the newest first: those still to confirm and ship
  page: true,
  blockSize: 15, // fewer rows than a filter matches, so the table offers "Select all N matching"
};

const cafes: ListConfig<roastery.Cafe> = {
  path: "/cafes",
  type: roastery.Cafe,
  title: "Cafés",
  lead: "The cafés that order from the roastery.",
  item: "café",
  name: "name",
  columns: ["ID", "country_code", "city", "email"],
  filters: ["country_code", "city"],
};

export const nav = [{ path: "/", title: "Overview" }, coffees, orders, cafes, { path: "/sales", title: "Sales" }];

const ID = ":id(\\d+|new)"; // a record's number, or a new one
export const routes: RouteRecordRaw[] = [
  { path: "/", name: "overview", component: OverviewScreen, meta: { title: "Overview" } },
  { path: "/sales", name: "sales", component: SalesScreen, meta: { title: "Sales" } },
  { path: `/orders/${ID}`, name: "order", component: OrderScreen, props: true, meta: { title: "Orders" } },
  ...[coffees, orders, cafes].map((screen) => ({
    path: `${screen.path}${screen.page ? "" : `/${ID}?`}`,
    name: screen.path.slice(1),
    component: ListScreen,
    props: { screen },
    meta: { title: screen.title },
  })),
  { path: "/:path(.*)*", name: "not-found", component: NotFoundScreen, meta: { title: "Not found" } },
];
