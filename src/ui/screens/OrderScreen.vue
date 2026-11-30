<script setup lang="ts">
// An order on its own page: its actions and figures, its details form, and its items as a detail table with a side
// sheet. The items table is scoped to the order by `force-filters` on order_ID, the 1:n relation. An item write
// changes the order (its total and its version token), so the page reads the order again and folds it into the
// details form, keeping unsaved edits. https://odata.atscript.dev/guide/relations
import { formatDecimalForDisplay } from "@atscript/ui";
import { AsTable, AsTableRoot, createDefaultCellTypes } from "@atscript/vue-table";
import { computed, ref, shallowRef } from "vue";
import { useRoute, useRouter } from "vue-router";

import { setUrl } from "../api";
import ActionBar from "../components/ActionBar.vue";
import RecordForm from "../components/RecordForm.vue";

const props = defineProps<{ id: string }>();
const route = useRoute();
const router = useRouter();
const orders = setUrl("Orders");
const items = setUrl("OrderItems");
const types = createDefaultCellTypes();
const itemColumns = ref(["coffee_ID", "quantityKg", "unitPrice", "amount"]);
const details = ref<InstanceType<typeof RecordForm>>();
const order = shallowRef<Record<string, unknown>>();
const item = computed(() => route.query.item as string | undefined);
const ofOrder = computed(() => ({ order_ID: Number(props.id) }));

const money = (value: unknown) => formatDecimalForDisplay({ value: value as string, currency: order.value?.currency_code as string }); // as the table's cells
const day = (value: unknown) => (value ? new Date(String(value)).toLocaleDateString(undefined, { day: "numeric", month: "short" }) : "—");
const openItem = (id: unknown) => router.replace({ query: { item: String(id) } });
const closeItem = () => router.replace({ query: {} });

function itemSaved(query: (opts: { silent: boolean }) => unknown, id?: unknown) {
  query({ silent: true });
  details.value?.reread(); // the new total and token
  if (id !== undefined) openItem(id);
}
</script>

<template>
  <div v-if="id === 'new'" class="page">
    <nav class="crumbs"><RouterLink to="/orders">Orders</RouterLink> / New order</nav>
    <RecordForm :url="orders" id="new" item="order" name="ID" @saved="(created) => router.replace(`/orders/${created}`)" />
  </div>
  <AsTableRoot v-else :key="id" v-slot="{ totalCount, query }" v-model:column-names="itemColumns" :url="items" :types :force-filters="ofOrder">
    <div class="screen" :class="{ 'with-sheet': item }">
      <div class="page">
        <nav class="crumbs"><RouterLink to="/orders">Orders</RouterLink> / Order {{ id }}</nav>
        <header v-if="order" class="card layer-0 order-hd">
          <div class="order-top">
            <h1>Order {{ order.ID }}</h1>
            <span class="pill" :data-status="order.status_code">{{ order.statusName }}</span>
            <ActionBar :url="orders" :row="order" @done="details?.reread()" />
          </div>
          <p class="order-who">{{ order.cafeName }} · {{ order.city }}, {{ order.country_code }} ({{ order.countryName }})</p>
          <dl class="figures">
            <div><dt>Total</dt><dd>{{ money(order.total) }}</dd></div>
            <div><dt>Items</dt><dd>{{ totalCount }}</dd></div>
            <div><dt>Ordered on</dt><dd>{{ day(order.orderDate) }}</dd></div>
            <div><dt>Deliver by</dt><dd>{{ day(order.deliveryDate) }}</dd></div>
          </dl>
        </header>
        <RecordForm ref="details" :url="orders" :id item="order" name="ID" @loaded="(row) => (order = row)" />
        <section class="card layer-0">
          <header class="items-hd">
            <h2>Items <span class="count">{{ totalCount }}</span></h2>
            <button type="button" class="c8-chrome btn" @click="openItem('new')"><span class="i-as-plus" /> Add item</button>
          </header>
          <AsTable @row-click="(row) => openItem(row.ID)" @main-action="(row) => openItem(row.ID)" />
        </section>
      </div>
      <RecordForm
        v-if="item"
        :key="item"
        sheet
        :url="items"
        :id="item"
        item="item"
        name="coffeeName"
        :preset="ofOrder"
        @close="closeItem"
        @saved="(created) => itemSaved(query, created)"
      />
    </div>
  </AsTableRoot>
</template>
