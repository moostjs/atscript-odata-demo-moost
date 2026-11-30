// The screens. A list screen is one component, configured per entity set.
import type { TAtscriptAnnotatedType, TAtscriptDataType } from "@atscript/typescript/utils";
import type { LocalRowAction, RowActionsConfig } from "@atscript/vue-table";
import type { RouteRecordRaw } from "vue-router";

import * as roastery from "../generated/roastery.as";
import { ops } from "../generated/roastery.model.gen";
import type { CoffeeSales } from "../model/coffee-sales.as";
import { callOperation } from "./api";
import { openDialog } from "./lib/dialog";
import { toast } from "./lib/toasts";
import ListScreen from "./screens/ListScreen.vue";
import OrderScreen from "./screens/OrderScreen.vue";
import OverviewScreen from "./screens/OverviewScreen.vue";

/** A field of the records of type T, or of the fields the server adds to them (Extra). */
type Field<T extends TAtscriptAnnotatedType, Extra = {}> = keyof (TAtscriptDataType<T> & Extra) & string;

export interface ListConfig<T extends TAtscriptAnnotatedType = TAtscriptAnnotatedType, Extra = {}> {
  path: string;
  /** The entity set's type: its URL, and the fields below are its own (or Extra's). */
  type: T;
  title: string;
  lead: string;
  /** One record, in a sentence: "coffee". */
  item: string;
  /** The field that names a record in the side sheet. */
  name: Field<T, Extra>;
  /** Columns shown at first (the rest are in Columns), and the filters shown at first. */
  columns: Field<T, Extra>[];
  filters: Field<T, Extra>[];
  /** A record opens on its own page (`<path>/:id`) instead of the side sheet. */
  page?: boolean;
  /** The rows' menu: the service's actions, and our own after them (`extra`). */
  rowActions?: RowActionsConfig;
  /** The coffee bag's art beside the sheet's title (components/LabelArt.vue). */
  art?: boolean;
  /** Rows read per call as the table scrolls (Atscript UI's default when not set). */
  blockSize?: number;
}

/** A list screen, its field names checked against its type. */
const list = <T extends TAtscriptAnnotatedType, Extra = {}>(config: ListConfig<T, Extra>) => config;

/** "Receive beans…" on a coffee: an `extra` row action over the service's unbound action receiveBeans, its
 *  parameters in a dialog, posted to the server's operations route (a message the service puts on a parameter
 *  lands on its field). https://odata.atscript.dev/guide/operations#calling-them */
const receiveBeans: LocalRowAction = {
  name: "receiveBeans",
  label: "Receive beans…",
  onInvoke: (row) =>
    openDialog({
      title: `Receive beans · ${row.name}`,
      submitText: "Receive",
      type: roastery.receiveBeansParams,
      data: { coffee: Number(row.ID) },
      async submit(params) {
        toast("good", "Receive beans", (await callOperation(ops.receiveBeans, params)).message);
      },
    }),
};

// Coffees with Ordered, the column the server adds (src/model/coffee-sales.as)
const coffees = list<typeof roastery.Coffee, CoffeeSales>({
  path: "/coffees",
  type: roastery.Coffee,
  title: "Coffees",
  lead: "Green-coffee lots on sale to cafés, by the kilo.",
  item: "coffee",
  name: "name",
  columns: ["ID", "origin_code", "process_code", "roastLevel", "score", "price", "stockKg", "orderedKg"],
  filters: ["origin_code", "process_code", "active"],
  art: true,
  rowActions: { extra: [receiveBeans] },
});

const orders = list({
  path: "/orders",
  type: roastery.Order,
  title: "Orders",
  lead: "Cafés' orders: confirm them, ship them, or cancel them.",
  item: "order",
  name: "ID",
  columns: ["ID", "status_code", "cafe_ID", "country_code", "orderDate", "deliveryDate", "total"],
  filters: ["status_code", "country_code", "cafe_ID", "orderDate"],
  page: true,
  blockSize: 15, // fewer rows than a filter matches, so the table offers "Select all N matching"
});

const cafes = list({
  path: "/cafes",
  type: roastery.Cafe,
  title: "Cafés",
  lead: "The cafés that order from the roastery.",
  item: "café",
  name: "name",
  columns: ["ID", "country_code", "city", "email"],
  filters: ["country_code", "city"],
});

export const nav = [{ path: "/", title: "Overview" }, coffees, orders, cafes];

export const routes: RouteRecordRaw[] = [
  { path: "/", name: "overview", component: OverviewScreen },
  { path: "/orders/:id", name: "order", component: OrderScreen, props: true },
  ...[coffees, orders, cafes].map((screen) => ({ path: `${screen.path}${screen.page ? "" : "/:id?"}`, name: screen.path.slice(1), component: ListScreen, props: { screen } })),
];
