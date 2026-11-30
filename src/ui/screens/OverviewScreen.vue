<script setup lang="ts">
// The roastery at a glance. Three grouped reads with the clients' aggregate(), which the server passes on to the
// service as $apply, and the service's bestsellers function through the server's operations route.
// https://odata.atscript.dev/guide/aggregation
import { getDefaultClientFactory } from "@atscript/ui";
import { shallowRef } from "vue";

import { callOperation, setUrl } from "../api";
import LabelArt from "../components/LabelArt.vue";
import { errorText } from "../lib/toasts";

type Row = Record<string, any>;
const table = (set: string) => getDefaultClientFactory()(setUrl(set));
/** The last six months as the service dates its orders ("2026-11", in UTC), this one last. */
const sixMonths = [-5, -4, -3, -2, -1, 0].map((offset) => {
  const d = new Date();
  d.setUTCMonth(d.getUTCMonth() + offset, 1);
  return d.toISOString().slice(0, 7);
});
const thisMonth = sixMonths[5];
const ORDER = ["N", "C", "S", "D", "X"]; // the pipeline's stages; Cancelled stands apart

const data = shallowRef<{ stages: Row[]; months: Row[]; currency?: string; origins: Row[]; best: Row[] }>();
const failed = shallowRef("");
Promise.all([
  table("Orders").aggregate({
    controls: { $groupBy: ["status_code", "statusName"], $select: ["status_code", "statusName", { $fn: "count", $field: "*", $as: "orders" }] },
  }),
  table("Orders").aggregate({
    filter: { status_code: { $ne: "X" }, orderMonth: { $gte: sixMonths[0] } },
    controls: { $groupBy: ["orderMonth", "currency_code"], $select: ["orderMonth", "currency_code", { $fn: "sum", $field: "total", $as: "revenue" }] },
  }),
  table("Coffees").aggregate({
    filter: { active: true },
    controls: { $groupBy: ["origin_code", "originName"], $select: ["origin_code", "originName", { $fn: "sum", $field: "stockKg", $as: "kg" }] },
  }),
  callOperation("bestsellers", { weeks: 12, count: 5 }),
]).then(([stages, months, origins, best]) => {
  data.value = {
    stages: (stages as Row[]).sort((a, b) => ORDER.indexOf(a.status_code) - ORDER.indexOf(b.status_code)),
    // all six, also this one on its first day: a month without orders is a 0
    months: sixMonths.map((m) => (months as Row[]).find((r) => r.orderMonth === m) ?? { orderMonth: m, revenue: 0 }),
    currency: (months as Row[])[0]?.currency_code,
    origins: (origins as Row[]).sort((a, b) => b.kg - a.kg),
    best: best.value,
  };
}, (error) => (failed.value = errorText(error)));

const max = (rows: Row[] = [], key: string) => Math.max(1, ...rows.map((r) => Number(r[key])));
const compact = new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 });
const monthName = (m: string) => new Date(`${m}-01T12:00`).toLocaleDateString(undefined, { month: "short" });
</script>

<template>
  <div class="page">
    <header class="page-hd">
      <h1>Overview</h1>
      <p>The roastery at a glance.</p>
    </header>
    <p v-if="failed" class="notice">{{ failed }}</p>
    <div class="ov">
      <section class="card layer-0 ov-card wide">
        <h2>Order pipeline</h2>
        <ol class="stages">
          <li v-for="s in data?.stages" :key="s.status_code" :class="{ apart: s.status_code === 'X' }">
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
          <li v-for="m in data?.months" :key="m.orderMonth" :class="{ now: m.orderMonth === thisMonth }">
            <span class="v">{{ compact.format(m.revenue) }}</span>
            <i class="col" :style="{ '--v': m.revenue / max(data?.months, 'revenue') }" />
            <span class="m">{{ monthName(m.orderMonth) }}{{ m.orderMonth === thisMonth ? " so far" : "" }}</span>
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
