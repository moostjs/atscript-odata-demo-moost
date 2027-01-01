<script setup lang="ts">
// What the cafés ordered, in totals: charts that filter each other and the groups under them, from one entity set. The
// service adds up every number ($apply). Which fields make groups and which are added up is marked in
// src/model/roastery.ui.as. https://ui.atscript.dev/tables/totals, https://ui.atscript.dev/tables/charts
import {
  AsAnalyticalTable, AsChart, AsExportButton, AsFilters, AsKpis, AsPresetPicker, AsTableRoot, browserPresets, STANDARD_PRESET_ID, useTableUrlQuery,
  type ChartTotalChoice, type KpiTile, type SystemPresetInput, type TableGroupingInput,
} from "@atscript/vue-table";
import { ref } from "vue";
import { useRoute, useRouter } from "vue-router";

import StatusCell from "../components/StatusCell.vue";
import * as roastery from "../../generated/roastery.as";
import { urlOf } from "../api";
import { me } from "../lib/me";

// filters, groups and totals live in the URL, and Back takes the last step back
const router = useRouter();
const urlQuery = useTableUrlQuery(useRoute(), router, { mode: "push" });
const grouping = ref<TableGroupingInput>({ by: ["country_code", "cafe_ID", "orderMonth"] });
// The views of the page: ours, and those the visitor saves. A view decides how the table starts, "Standard" at first; a
// link with filters is applied after it. https://ui.atscript.dev/tables/presets
const start = {
  filters: ["orderDate", "country_code", "cafe_ID"], // the fields in the filter bar
  columns: { columnNames: ["ID", "status_code", "cafe_ID", "country_code", "orderDate", "total"] }, // of the orders behind a group
  sorters: [{ field: "orderDate", direction: "desc" as const }], // the newest order first
};
const systemPresets: SystemPresetInput[] = [
  { id: STANDARD_PRESET_ID, label: "Standard", content: start },
  { id: "month", label: "This month", content: { ...start, filterOps: { orderDate: [{ type: "eq", value: ["month"] }] } } },
  { id: "germany", label: "Germany by café", content: { ...start, filterOps: { country_code: [{ type: "eq", value: ["DE"] }] }, grouping: { by: ["cafe_ID", "orderMonth"] } } },
];
// What the visitor saves stays in this browser: another device does not have it, and Safari deletes it after 7 days of use
// without a visit. With `user` Marco and Lena each see their own. https://ui.atscript.dev/tables/browser-presets
const preset = { app: "roastery", tableKey: "sales", store: browserPresets({ user: () => me.value?.user.id }), systemPresets };
const components = { status: StatusCell };
// The title of the first chart is a menu with these, in the words of the tiles. The choice is in the address and in a
// saved view, by the chart's `name`. https://ui.atscript.dev/tables/charts#choices
const totalChoices: ChartTotalChoice[] = [
  { total: "total", label: "Revenue" },
  { total: { fn: "count", field: "*" }, label: "Orders" },
  { total: { fn: "avg", field: "total" }, label: "Average order" },
];

/** One goal for all orders, so none for a part of them: with a filter, or for a sales user, who gets only the orders of
 *  one country from the server (src/server/rules.ts). */
const goal: KpiTile["target"] = ({ currency, filters, search, hasOtherConditions }) =>
  me.value?.user.role === "manager" && currency === "EUR" && Object.keys(filters).length === 0 && !search && !hasOtherConditions ? 110_000 : undefined;
// With a period in the filter each number is compared with the period before it: this month so far with the same days of
// last month. An average or a number of cafés is neither good nor bad. https://ui.atscript.dev/tables/kpis
const tiles: KpiTile[] = [
  { total: "total", label: "Revenue", better: "more", target: goal },
  { total: { fn: "count", field: "*" }, label: "Orders", better: "more" },
  { total: { fn: "avg", field: "total" }, label: "Average order" },
  { total: { fn: "countDistinct", field: "cafe_ID" }, label: "Cafés" },
];
</script>

<template>
  <!-- a cancelled order is no sale -->
  <AsTableRoot
    v-slot="{ showConfigDialog }"
    v-model:url-query="urlQuery"
    v-model:grouping="grouping"
    :url="urlOf(roastery.Order)"
    :force-filters="{ status_code: { $ne: 'X' } }"
    :query-rows="false"
    :preset
    :components
    @main-action="(order) => router.push(`/orders/${order.ID}`)"
  >
    <div class="page">
      <header class="page-hd">
        <h1>Sales</h1>
        <p>What the cafés ordered, without cancelled orders.</p>
      </header>
      <div class="sales">
        <section class="card layer-0 sales-filters">
          <AsPresetPicker />
          <!-- on a phone one line that says what is on: https://ui.atscript.dev/tables/filtering#fold -->
          <AsFilters fold />
          <button type="button" class="more-filters" @click="showConfigDialog('filters')">+ More filters</button>
          <!-- the groups with all their levels, also the closed ones; the dialog offers the orders too -->
          <AsExportButton format="xlsx" content="groups" filename="sales" totals filters :page-size="200" />
        </section>
        <AsKpis compare="before" date="orderDate" :tiles="tiles" />
        <div class="as-page-charts">
          <!-- OData has no groups by month, so the service has a text with the month, "2026-11": `period` says that it is one -->
          <AsChart name="main" :by="{ field: 'orderMonth', period: 'month' }" :total-choices="totalChoices" />
          <AsChart by="country_code" total="total" label="Revenue by country" />
          <AsChart by="cafe_ID" total="total" :limit="8" label="Best cafés" />
          <AsChart by="status_code" :total="{ fn: 'count', field: '*' }" type="donut" label="Orders by status" />
        </div>
        <section class="card layer-0 sales-groups">
          <!-- a month opens to its first orders, with the filters of the page and without the cancelled ones; an order opens its
               page (main-action above). https://ui.atscript.dev/tables/totals#rows-inside -->
          <AsAnalyticalTable label="Sales by group" group-rows="inside" />
        </section>
      </div>
    </div>
  </AsTableRoot>
</template>
