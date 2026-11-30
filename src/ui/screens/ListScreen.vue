<script setup lang="ts" generic="T extends TAtscriptAnnotatedType">
// An entity set's table and toolbar, a record in a side sheet or on its own page (routes.ts configures each set).
// The set's controller on the server answers its /meta from the live $metadata, so its columns, filters, value helps
// and the service's bound actions need no code here. With every loaded row selected, the table offers all rows the
// filter matches (select-all-matching): the server runs an action on that query.
// https://odata.atscript.dev/guide/operations#several-rows
import type { TAtscriptAnnotatedType } from "@atscript/typescript/utils";
import { AsTableRoot, AsWindowTable, createDefaultCellTypes, useTableUrlQuery, type ActionResult, type TVueTableActionInfo } from "@atscript/vue-table";
import { ref } from "vue";
import { useRoute, useRouter } from "vue-router";

import { urlOf } from "../api";
import CoffeeCell from "../components/CoffeeCell.vue";
import LabelArt from "../components/LabelArt.vue";
import RecordForm from "../components/RecordForm.vue";
import RoastCell from "../components/RoastCell.vue";
import StatusCell from "../components/StatusCell.vue";
import TableToolbar from "../components/TableToolbar.vue";
import { actionToast } from "../lib/toasts";
import type { ListConfig } from "../routes";

const props = defineProps<{ screen: ListConfig<T> }>();
const route = useRoute();
const router = useRouter();
const url = urlOf(props.screen.type);
const urlQuery = useTableUrlQuery(route, router); // filters, sorters and search live in the URL
const columnNames = ref<string[]>([...props.screen.columns]);
const filterFields = ref<string[]>([...props.screen.filters]);
const types = createDefaultCellTypes();
const components = { coffee: CoffeeCell, roast: RoastCell, status: StatusCell }; // @ui.table.component in roastery.ui.as
const root = ref<InstanceType<typeof AsTableRoot>>();
const sheet = ref<InstanceType<typeof RecordForm>>();

const open = (id: unknown, replace = false) => router[replace ? "replace" : "push"]({ path: `${props.screen.path}/${id}`, query: props.screen.page ? {} : route.query });
const close = () => router.push({ path: props.screen.path, query: route.query });
const refresh = () => root.value?.state.query({ silent: true });

function settled(action: TVueTableActionInfo, _ids: unknown[], result: ActionResult) {
  actionToast(action, result);
  if (result.kind === "custom") refresh(); // our own actions may have written
  if (result.ok && route.params.id !== "new") sheet.value?.reread(); // the open record may have changed too
}

function saved(id?: unknown) {
  refresh();
  if (id !== undefined) open(id, true); // the new record takes the place of the blank form in the history
}
</script>

<template>
  <AsTableRoot
    ref="root"
    v-slot="{ tableDef, totalCount }"
    v-model:url-query="urlQuery"
    v-model:column-names="columnNames"
    v-model:filter-fields="filterFields"
    :url
    :types
    :components
    :row-actions="screen.rowActions"
    :block-size="screen.blockSize"
    select-all-matching
    @action="settled"
  >
    <div class="screen" :class="{ 'with-sheet': route.params.id }">
      <div class="page">
        <header class="page-hd">
          <h1>{{ screen.title }} <span class="count">{{ totalCount }}</span></h1>
          <p>{{ screen.lead }}</p>
        </header>
        <section class="card layer-0">
          <TableToolbar :item="screen.item" :title="screen.title" @create="open('new')" />
          <AsWindowTable
            class="list-table"
            select="multi"
            select-on="control"
            row-actions-column="last"
            :row-height="48"
            @row-click="(row) => open(row[tableDef!.primaryKeys[0]!])"
            @main-action="(row) => open(row[tableDef!.primaryKeys[0]!])"
          />
        </section>
      </div>
      <RecordForm
        v-if="route.params.id"
        ref="sheet"
        sheet
        :key="String(route.params.id)"
        :url
        :id="String(route.params.id)"
        :item="screen.item"
        :name="screen.name"
        @close="close"
        @saved="saved"
      >
        <template v-if="screen.art" #art="{ row }"><LabelArt :row /></template>
      </RecordForm>
    </div>
  </AsTableRoot>
</template>
