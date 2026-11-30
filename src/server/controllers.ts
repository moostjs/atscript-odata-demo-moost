// One controller per entity set the page writes, each serving Atscript DB's REST endpoints at /api/roastery/<set>.
// The generated bases add the service's bound actions (Retire, Ship, …) as db actions; the code lists the forms and
// filters pick from get read-only controllers in main.ts. https://odata.atscript.dev/guide/server,
// https://odata.atscript.dev/guide/operations#the-controllers-module
import { DbDecorations, TableController, type TDbDecorateContext } from "@atscript/moost-db";
import { ODataTableController } from "@atscript/moost-odata";
import { Controller, Inherit } from "moost";

import * as roastery from "../generated/roastery.as";
import { CoffeesBase, OrdersBase, RoasteryOperationsBase } from "../generated/roastery.controllers.gen";
import { CoffeeSales } from "../model/coffee-sales.as";
import { space } from "./space";

/** Coffees, plus Ordered, a column the service doesn't have: the kg of every order's items, summed per coffee by one
 *  aggregate() on OrderItems per page of rows. https://odata.atscript.dev/guide/server */
@TableController(roastery.Coffee, "api/roastery/Coffees")
@DbDecorations(CoffeeSales, { requires: { orderedKg: ["ID"] } })
export class CoffeesController extends CoffeesBase {
  // Rows of Coffees: `requires` reads their ID whenever orderedKg is asked for
  protected override async decorateRows(rows: (Pick<roastery.Coffee, "ID"> & Pick<CoffeeSales, "orderedKg">)[], ctx: TDbDecorateContext) {
    if (!ctx.decorations.has("orderedKg") || rows.length === 0) return;
    const ordered = await space.getTable(roastery.OrderItem).aggregate({
      filter: { coffee_ID: { $in: rows.map((row) => row.ID) } },
      controls: { $groupBy: ["coffee_ID"], $select: ["coffee_ID", { $fn: "sum", $field: "quantityKg", $as: "kg" }] },
    });
    const kg = new Map(ordered.map((group) => [group.coffee_ID, Number(group.kg)])); // the server's aggregate() rows are untyped
    for (const row of rows) row.orderedKg = kg.get(row.ID) ?? 0;
  }
}

/** Orders: Confirm, Ship and Cancel, on one row or on all rows a filter matches. */
@TableController(roastery.Order, "api/roastery/Orders")
export class OrdersController extends OrdersBase {}

@TableController(roastery.OrderItem, "api/roastery/OrderItems")
export class OrderItemsController extends ODataTableController<typeof roastery.OrderItem> {}

@TableController(roastery.Cafe, "api/roastery/Cafes")
export class CafesController extends ODataTableController<typeof roastery.Cafe> {}

/** The service's unbound operations (receiveBeans, bestsellers) as POST routes, their parameters as the body. */
@Inherit()
@Controller("api/roastery/ops")
export class OperationsController extends RoasteryOperationsBase {}

export const own = [CoffeesController, OrdersController, OrderItemsController, CafesController];
