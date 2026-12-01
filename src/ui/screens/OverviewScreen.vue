<script setup lang="ts">
// The roastery at a glance. Three grouped reads with the clients' aggregate(), which the server passes on to the
// service as $apply, and the service's bestsellers function through the server's operations route. The rows are
// typed by what each call selects. https://odata.atscript.dev/guide/aggregation
import { computed, shallowRef } from "vue";

import * as roastery from "../../generated/roastery.as";
import { ops } from "../../generated/roastery.model.gen";
import { CoffeeRow } from "../../model/coffee-row.as";
import { client, roasteryOps } from "../api";
import LabelArt from "../components/LabelArt.vue";
import { errorText } from "../lib/toasts";

/** The last six months as the service dates its orders ("2026-11", in UTC), this one last. */
const sixMonths = [-5, -4, -3, -2, -1, 0].map((offset) => {
  const d = new Date();
  d.setUTCMonth(d.getUTCMonth() + offset, 1);
  return d.toISOString().slice(0, 7);
});
const thisMonth = sixMonths[5];
const ORDER = ["N", "C", "S", "D", "X"]; // the pipeline's stages; Cancelled stands apart

const orders = client(roastery.Order);
const overview = Promise.all([
  orders.aggregate({
    controls: { $groupBy: ["status_code", "statusName"], $select: ["status_code", "statusName", { $fn: "count", $field: "*", $as: "orders" }] },
  }),
  orders.aggregate({
    filter: { status_code: { $ne: "X" }, orderMonth: { $gte: sixMonths[0] } },
    controls: { $groupBy: ["orderMonth", "currency_code"], $select: ["orderMonth", "currency_code", { $fn: "sum", $field: "total", $as: "revenue" }] },
  }),
  client(CoffeeRow).aggregate({ // the server serves Coffees through their view (src/server/controllers.ts)
    filter: { active: true },
    controls: { $groupBy: ["origin_code", "originName"], $select: ["origin_code", "originName", { $fn: "sum", $field: "stockKg", $as: "kg" }] },
  }),
  roasteryOps.call(ops.bestsellers, { weeks: 12, count: 5 }),
]).then(([stages, months, origins, best]) => ({
  stages: stages.sort((a, b) => ORDER.indexOf(a.status_code ?? "") - ORDER.indexOf(b.status_code ?? "")),
  // all six, also this one on its first day: a month without orders is a 0
  months: sixMonths.map((month) => ({ month, revenue: Number(months.find((r) => r.orderMonth === month)?.revenue ?? 0) })),
  currency: months[0]?.currency_code,
  origins: origins.sort((a, b) => b.kg - a.kg),
  best: best.value,
}));

const data = shallowRef<Awaited<typeof overview>>();
const failed = shallowRef("");
overview.then((value) => (data.value = value), (error) => (failed.value = errorText(error)));

// The banner: a greeting by the local hour, and the pipeline's next steps, new orders to confirm and confirmed ones to ship
const hour = new Date().getHours();
const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
const todo = computed(() => {
  if (!data.value) return "";
  const [toConfirm, toShip] = ["N", "C"].map((code) => data.value!.stages.find((s) => s.status_code === code)?.orders ?? 0);
  return `${toConfirm} new order${toConfirm === 1 ? "" : "s"} to confirm · ${toShip} to ship`;
});

/** The largest value of a column, at least 1: the full length of its bars. */
const max = <R>(rows: R[] = [], key: keyof R) => Math.max(1, ...rows.map((r) => Number(r[key])));
const compact = new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 });
const monthName = (m: string) => new Date(`${m}-01T12:00`).toLocaleDateString(undefined, { month: "short" });
</script>

<template>
  <div class="page overview">
    <header class="card banner dark">
      <h1>{{ greeting }}</h1>
      <p>{{ todo }}</p>
    </header>
    <p v-if="failed" class="notice">{{ failed }}</p>
    <div class="ov">
      <section class="card layer-0 ov-card wide">
        <h2>Order pipeline</h2>
        <ol class="stages">
          <li v-for="s in data?.stages" :key="String(s.status_code)" :class="{ apart: s.status_code === 'X' }">
            <RouterLink class="c8-chrome" :to="`/orders?status_code='${s.status_code}'`">
              <span class="pill" :data-status="s.status_code">{{ s.statusName }}</span>
              <b>{{ s.orders }}</b>
              <i class="meter" :style="{ '--v': s.orders / max(data?.stages, 'orders') }" />
            </RouterLink>
          </li>
        </ol>
      </section>

      <section class="card layer-0 ov-card">
        <h2>Revenue by month <small>{{ data?.currency }}</small></h2>
        <ol class="months">
          <li v-for="m in data?.months" :key="m.month" :class="{ now: m.month === thisMonth }">
            <span class="v">{{ compact.format(m.revenue) }}</span>
            <i class="col" :style="{ '--v': m.revenue / max(data?.months, 'revenue') }" />
            <span class="m">{{ monthName(m.month) }}{{ m.month === thisMonth ? " so far" : "" }}</span>
          </li>
        </ol>
      </section>

      <section class="card layer-0 ov-card">
        <h2>Bestsellers <small>last 12 weeks</small></h2>
        <ol class="best">
          <li v-for="c in data?.best" :key="c.ID">
            <RouterLink :to="`/coffees/${c.ID}`"><LabelArt :row="c" /><b>{{ c.name }}</b> <small>{{ c.originName }} · {{ c.processName }} · {{ c.score }} points</small></RouterLink>
          </li>
        </ol>
      </section>

      <section class="card layer-0 ov-card wide">
        <h2>Beans in stock by origin <small>kg</small></h2>
        <ul class="bars">
          <li v-for="o in data?.origins" :key="o.origin_code">
            <span>{{ o.originName }}</span>
            <i class="bar" :style="{ '--v': o.kg / max(data?.origins, 'kg') }" />
            <b>{{ o.kg }}</b>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>
