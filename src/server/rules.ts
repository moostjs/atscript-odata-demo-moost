// What sales may see and do, in one place: forUser() adds it to a controller's base with Moost DB's hooks, so every
// route of the controller follows it. A manager's requests pass as they are.
// https://odata.atscript.dev/guide/own-rules#your-own-base-class, https://db.atscript.dev/http/customization
import { andFilters, type FilterExpr, type TDbWriteGuardContext, type TMetaResponse } from "@atscript/db";
import { notFoundError, type TDbControlsType, type TDbRequestContext, type TDbRequestEndpoint } from "@atscript/moost-db";
import type { ODataTableController } from "@atscript/moost-odata";
import { ValidatorError } from "@atscript/typescript/utils";
import { HttpError } from "@moostjs/event-http";
import type { WithRelation } from "@uniqu/core";
import { Inherit } from "moost";

import * as roastery from "../generated/roastery.as";
import { space } from "./space";
import { currentUser } from "./users";

const isSales = () => currentUser().role === "sales";
export function managersOnly() {
  if (isSales()) throw new HttpError(403, "Only a manager may do this");
}

/** The cafés of the user's country, or the orders that ship to it. */
export const inCountry = () => ({ country_code: currentUser().country! });

interface Rules {
  /** The rows sales works with (all when not set). */
  rows?: () => FilterExpr;
  /** What only a manager may do. */
  managers?: TDbRequestEndpoint[];
}

export function forUser<B extends abstract new (...args: any[]) => ODataTableController<any, any>>(
  Base: B,
  { rows, managers = [] }: Rules,
) {
  const scope = () => (isSales() ? rows?.() : undefined);

  @Inherit()
  abstract class ForUser extends Base {
    /** First on every route. */
    protected override async prepareRequest(ctx: TDbRequestContext) {
      await super.prepareRequest(ctx);
      if (managers.includes(ctx.endpoint)) managersOnly();
    }

    /** The rows of every read, and those an action or a delete may take. */
    protected override transformFilter(filter: FilterExpr) {
      return andFilters(filter, scope());
    }

    /** The rows $with loads beside them, at every level. */
    protected override validateControls(controls: Record<string, unknown>, type: TDbControlsType) {
      const error = super.validateControls(controls, type);
      if (!error && isSales()) scopeRelations(controls.$with);
      return error;
    }

    /** The rows a write changes, which transformFilter does not reach, and what they name: a record stays in the
     *  country. */
    protected override async guardWrite(ctx: TDbWriteGuardContext) {
      if (!scope()) return;
      if (!ctx.action.startsWith("insert")) await this.checkInScope(ctx);
      const { country } = currentUser();
      for (const { country_code, cafe_ID, order_ID } of ctx.rows) {
        if (country_code !== undefined && country_code !== country) refuse("country_code", `You work for ${country} only`);
        if (cafe_ID !== undefined && !(await isOwn(roastery.Cafe, cafe_ID))) refuse("cafe_ID", "Pick one of your cafés");
        if (order_ID !== undefined && !(await isOwn(roastery.Order, order_ID))) refuse("order_ID", "Pick one of your orders");
      }
    }

    private async checkInScope(ctx: TDbWriteGuardContext) {
      // A row without its key has no filter: the table refuses it.
      const changed = ctx.rows.map((_, i) => ctx.filterFor(i)).filter((filter) => filter !== null);
      if (changed.length === 0) return;
      const filter = this.transformFilter({ $or: changed });
      const inScope = await this.table.count({ filter });
      if (inScope < changed.length) throw notFoundError();
    }

    /** /meta says the same, and the page follows it: no button for what only a manager may do. */
    protected override applyMetaOverlay(meta: TMetaResponse) {
      if (!isSales()) return meta;
      const crud = Object.fromEntries(Object.entries(meta.crud).filter(([op]) => !managers.includes(op as TDbRequestEndpoint)));
      const actions = managers.includes("action") ? [] : meta.actions;
      return { ...meta, crud, actions };
    }
  }
  return ForUser;
}

function scopeRelations(relations: unknown) {
  for (const relation of (relations ?? []) as WithRelation[]) {
    if (["cafe", "order"].includes(relation.name)) relation.filter = andFilters(relation.filter, inCountry());
    scopeRelations(relation.controls?.$with);
  }
}

const isOwn = (type: typeof roastery.Cafe | typeof roastery.Order, ID: unknown) =>
  space.getTable(type).count({ filter: { ID, ...inCountry() } as FilterExpr });

function refuse(path: string, message: string): never {
  throw new ValidatorError([{ path, message }]);
}
