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

/** Coffees, plus Sold, a column the service doesn't have: per page of rows, one aggregate() on OrderItems that leaves
 *  out the items of cancelled orders (status X), read first. https://odata.atscript.dev/guide/server */
@TableController(roastery.Coffee, "api/roastery/Coffees")
@DbDecorations(CoffeeSales, { requires: { soldKg: ["ID"] } })
export class CoffeesController extends CoffeesBase {
  protected override async decorateRows(rows: Record<string, unknown>[], ctx: TDbDecorateContext) {
    if (!ctx.decorations.has("soldKg") || rows.length === 0) return;
    const cancelled = await space.getTable(roastery.Order).findMany({ filter: { status_code: "X" }, controls: { $select: ["ID"], $limit: 201 } });
    const sold = await space.getTable(roastery.OrderItem).aggregate({
      filter: { coffee_ID: { $in: rows.map((row) => row.ID as number) }, order_ID: { $nin: cancelled.map((order) => order.ID) } },
      controls: { $groupBy: ["coffee_ID"], $select: ["coffee_ID", { $fn: "sum", $field: "quantityKg", $as: "kg" }] },
    });
    const kg = new Map(sold.map((group) => [group.coffee_ID, group.kg]));
    for (const row of rows) row.soldKg = kg.get(row.ID as number) ?? 0;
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
