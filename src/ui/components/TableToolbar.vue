<script setup lang="ts">
// Search, filters, actions and table tools over the table it sits in (Atscript UI ships no toolbar). Its parts
// read the table's state; the actions are the service's, offered where the set has them. Export CSV reads every
// matching row, page by page. https://ui.atscript.dev/tables/export
import { AsFilters, AsTableActions, downloadExport, useTableContext, useTableExport } from "@atscript/vue-table";
import { errorText, toast } from "../lib/toasts";

const props = defineProps<{ item: string; title: string }>();
defineEmits<{ create: [] }>();

const { state } = useTableContext();
const { exportRows, exporting } = useTableExport();
async function exportCsv() {
  try {
    const filename = `${props.title.toLowerCase()}.csv`;
    // 200 rows a read: the service reads at most 201 at a time.
    downloadExport(await exportRows({ filename, csv: { bom: true }, pageSize: 200 }));
  } catch (error) {
    toast("bad", "Export failed", errorText(error));
  }
}
</script>

<template>
  <div class="toolbar">
    <label v-if="state.tableDef.value?.searchable" class="search">
      <span class="i-as-search" aria-hidden="true" />
      <input v-model="state.searchTerm.value" type="search" :placeholder="`Search ${title.toLowerCase()}`" />
    </label>
    <AsFilters />
    <button type="button" class="more-filters" @click="state.showConfigDialog('filters')">+ More filters</button>
    <span v-if="state.selectedCount.value" class="selcount">
      <button type="button" aria-label="Clear the selection" @click="state.clearSelection()"><span class="i-as-close" /></button>
      {{ state.selectedCount.value }} selected
    </span>
    <AsTableActions />
    <span class="push">
      <button type="button" class="c8-flat btn" @click="state.showConfigDialog('columns')"><span class="i-as-columns" /> Columns</button>
      <button type="button" class="c8-flat btn" :disabled="exporting" @click="exportCsv"><span class="i-as-arrow-down" /> Export CSV</button>
      <button v-if="state.tableDef.value?.crud.insert" type="button" class="c8-chrome btn" @click="$emit('create')"><span class="i-as-plus" /> New {{ item }}</button>
    </span>
  </div>
</template>
