// One controller per entity set the page writes, each serving Atscript DB's REST endpoints at /api/roastery/<set>
// (Coffees at /api/roastery/CoffeeRows, its view). The generated bases add the service's bound actions (Retire,
// Ship, …) as db actions, and forUser() what the current user may see and do (rules.ts). The code lists the forms and
// filters pick from get read-only controllers in main.ts.
// https://odata.atscript.dev/guide/server, https://odata.atscript.dev/guide/operations#the-controllers-module
import { TableController, type TDbComputeHostContext } from "@atscript/moost-db";
import { ODataTableController } from "@atscript/moost-odata";
import { Controller, Inherit } from "moost";

import * as roastery from "../generated/roastery.as";
import { CoffeesBase, OrdersBase, RoasteryOperationsBase } from "../generated/roastery.controllers.gen";
import { CoffeeRow } from "../model/coffee-row.as";
import { forUser, inCountry, managersOnly } from "./rules";
import { space } from "./space";

/** Coffees as the page reads them (CoffeeRow): reads through the view, writes to the Coffees entity set.
 *  https://odata.atscript.dev/guide/server#computed-columns */
@TableController(CoffeeRow, "api/roastery/CoffeeRows")
export class CoffeesController extends forUser(CoffeesBase, {
  managers: ["insert", "replace", "update", "remove", "action"],
}) {
  // Sold: one aggregate() on OrderItems per page of rows. The browser app fills it with the same body (src/odata.ts).
  protected override async computeHost(rows: Partial<CoffeeRow>[], ctx: TDbComputeHostContext<CoffeeRow>) {
    if (!ctx.fields.has("soldKg") || rows.length === 0) return;
    const sold = await space.getTable(roastery.OrderItem).aggregate({
      filter: { coffee_ID: { $in: rows.map((row) => row.ID!) }, order: { $some: { status_code: { $ne: "X" } } } },
      controls: { $groupBy: ["coffee_ID"], $select: ["coffee_ID", { $fn: "sum", $field: "quantityKg", $as: "kg" }] },
    });
    const kg = new Map(sold.map((group) => [group.coffee_ID, group.kg]));
    for (const row of rows) row.soldKg = kg.get(row.ID!) ?? 0;
  }
}

/** Orders: Confirm, Ship and Cancel, on one row or on all rows a filter matches. Orders and their items are
 *  draft-enabled on the service: a save of either goes out as the draft steps (Edit, change, Prepare, Activate)
 *  inside Atscript OData, so the server has no draft code. https://odata.atscript.dev/guide/drafts */
@TableController(roastery.Order, "api/roastery/Orders")
export class OrdersController extends forUser(OrdersBase, { rows: inCountry }) {}

@TableController(roastery.OrderItem, "api/roastery/OrderItems")
export class OrderItemsController extends forUser(ODataTableController<typeof roastery.OrderItem>, {
  rows: () => ({ order: { $some: inCountry() } }),
}) {}

@TableController(roastery.Cafe, "api/roastery/Cafes")
export class CafesController extends forUser(ODataTableController<typeof roastery.Cafe>, {
  rows: inCountry,
  managers: ["remove"],
}) {}

/** The service's unbound operations (receiveBeans, bestsellers) as POST routes, their parameters as the body. */
@Inherit()
@Controller("api/roastery/ops")
export class OperationsController extends RoasteryOperationsBase {
  @Inherit()
  override op_receiveBeans(params: roastery.receiveBeansParams) {
    managersOnly();
    return super.op_receiveBeans(params);
  }
}

export const own = [CoffeesController, OrdersController, OrderItemsController, CafesController];
