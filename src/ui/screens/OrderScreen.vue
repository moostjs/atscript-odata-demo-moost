<script setup lang="ts">
// An order on its own page. Its items table is scoped to it by `force-filters` on order_ID, the 1:n relation. An item
// write changes the order (its total and its version token), so the page reads the order again into the details
// form, keeping unsaved edits. https://odata.atscript.dev/guide/relations
import { formatDecimalForDisplay } from "@atscript/ui";
import { AsTable, AsTableRoot, createDefaultCellTypes } from "@atscript/vue-table";
import { useMediaQuery } from "@vueuse/core";
import { computed, ref, shallowRef, watch } from "vue";
import { useRoute, useRouter } from "vue-router";

import * as roastery from "../../generated/roastery.as";
import { urlOf } from "../api";
import ActionBar from "../components/ActionBar.vue";
import RecordForm from "../components/RecordForm.vue";

const props = defineProps<{ id: string }>();
const route = useRoute();
const router = useRouter();
const orders = urlOf(roastery.Order);
const items = urlOf(roastery.OrderItem);
const types = createDefaultCellTypes();
// On a phone the items table keeps to the columns its width holds; the item's sheet shows the price per kg
const phone = useMediaQuery("(max-width: 719px)");
const columnsFor = (narrow: boolean): (keyof roastery.OrderItem)[] => (narrow ? ["coffee_ID", "quantityKg", "amount"] : ["coffee_ID", "quantityKg", "unitPrice", "amount"]);
const itemColumns = ref(columnsFor(phone.value));
watch(phone, (narrow) => (itemColumns.value = columnsFor(narrow)));
const details = ref<InstanceType<typeof RecordForm>>();
const order = shallowRef<Partial<roastery.Order>>();
const item = computed(() => route.query.item as string | undefined);
const ofOrder = computed(() => ({ order_ID: Number(props.id) }));
// A new item starts in its order's currency, which its form shows on the price and the line total (the service sets it):
// the item's sheet opens once the order is read
const newItem = computed(() => ({ ...ofOrder.value, currency_code: order.value?.currency_code }));

const money = (value?: decimal) => formatDecimalForDisplay({ value, currency: order.value?.currency_code }); // as the table's cells
const day = (value: unknown) => (value ? new Date(String(value)).toLocaleDateString(undefined, { day: "numeric", month: "short", timeZone: "UTC" }) : "—"); // a YYYY-MM-DD is midnight UTC: the day in UTC
// The list as it was left, with its filters in the URL (vue-router keeps where Back goes in the history's state)
const list = String(history.state.back ?? "").startsWith("/orders?") ? String(history.state.back) : "/orders";
const openItem = (id: unknown) => router.replace({ query: { item: String(id) } });
const closeItem = () => router.replace({ query: {} });

function itemSaved(query: (opts: { silent: boolean }) => unknown, id?: unknown) {
  query({ silent: true });
  details.value?.reread(); // the new total and token
  if (id !== undefined) openItem(id);
}
</script>

<template>
  <div v-if="id === 'new'" class="page order">
    <nav class="crumbs"><RouterLink :to="list">Orders</RouterLink> / New order</nav>
    <RecordForm :url="orders" id="new" item="order" name="ID" @close="router.push(list)" @saved="(created) => router.replace(`/orders/${created}`)" />
  </div>
  <AsTableRoot v-else :key="id" v-slot="{ totalCount, query }" v-model:column-names="itemColumns" :url="items" :types :force-filters="ofOrder">
    <div class="screen" :class="{ 'with-sheet': item }">
      <div class="page order">
        <nav class="crumbs"><RouterLink :to="list">Orders</RouterLink> / Order {{ id }}</nav>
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
        <div class="order-cols">
          <section v-if="order" class="card layer-0">
            <header class="items-hd">
              <h2>Items <span class="count">{{ totalCount }}</span></h2>
              <button v-if="order.canConfirm" type="button" class="c8-chrome btn" @click="openItem('new')"><span class="i-as-plus" /> Add item</button>
            </header>
            <AsTable @row-click="(row) => openItem(row.ID)" @main-action="(row) => openItem(row.ID)" />
          </section>
          <!-- the row says what the service still takes: changes until the order ships, items until it is confirmed -->
          <RecordForm ref="details" :url="orders" :id item="order" name="ID" :locked="order && !order.canCancel" @loaded="(row) => (order = row)" @close="router.push(list)" />
        </div>
      </div>
      <RecordForm
        v-if="item && order"
        :key="item"
        sheet
        :url="items"
        :id="item"
        item="item"
        name="coffeeName"
        :preset="newItem"
        :locked="!order.canConfirm"
        @close="closeItem"
        @saved="(created) => itemSaved(query, created)"
      />
    </div>
  </AsTableRoot>
</template>
