<script setup lang="ts">
// Search, filters, actions and table tools over the table it sits in (Atscript UI ships no toolbar). Its parts
// read the table's state; the actions are the service's, offered where the set has them. Export CSV reads every
// matching row, page by page. https://ui.atscript.dev/tables/export
// On a phone (app.css) the search shares its row with a Filters toggle, a menu of the table tools and New; the
// filters fold away under that row until the toggle opens them, and the toggle counts the active ones.
import { AsFilters, AsTableActions, downloadExport, useTableContext, useTableExport } from "@atscript/vue-table";
import { DropdownMenuContent, DropdownMenuItem, DropdownMenuPortal, DropdownMenuRoot, DropdownMenuTrigger } from "reka-ui";
import { computed, ref } from "vue";
import { errorText, toast } from "../lib/toasts";

const props = defineProps<{ item: string; title: string }>();
defineEmits<{ create: [] }>();

const { state } = useTableContext();
const { exportRows, exporting } = useTableExport();
const filtersOpen = ref(false);
const activeFilters = computed(() => Object.values(state.filters.value).filter((conditions) => conditions?.length).length + state.residualFilters.value.length);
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
  <div class="toolbar" :class="{ 'filters-open': filtersOpen }">
    <label v-if="state.tableDef.value?.searchable" class="search">
      <span class="i-as-search" aria-hidden="true" />
      <input v-model="state.searchTerm.value" type="search" :placeholder="`Search ${title.toLowerCase()}`" />
    </label>
    <button type="button" class="filters-toggle c8-chrome btn" :aria-expanded="filtersOpen" :data-on="filtersOpen" @click="filtersOpen = !filtersOpen">
      <span class="i-as-filter" /> Filters<template v-if="activeFilters"> · {{ activeFilters }}</template>
    </button>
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
      <DropdownMenuRoot :modal="false">
        <DropdownMenuTrigger class="tools c8-flat btn btn-square" aria-label="Table tools"><span class="i-as-ellipsis btn-icon" /></DropdownMenuTrigger>
        <DropdownMenuPortal>
          <DropdownMenuContent class="as-table-actions-menu" align="end" :side-offset="4">
            <DropdownMenuItem class="as-table-actions-menu-item" @select="state.showConfigDialog('columns')"><span class="i-as-columns as-table-actions-menu-item-icon" /> Columns</DropdownMenuItem>
            <DropdownMenuItem class="as-table-actions-menu-item" :disabled="exporting" @select="exportCsv"><span class="i-as-arrow-down as-table-actions-menu-item-icon" /> Export CSV</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenuPortal>
      </DropdownMenuRoot>
      <button v-if="state.tableDef.value?.crud.insert" type="button" class="new c8-chrome btn" :aria-label="`New ${item}`" @click="$emit('create')">
        <span class="i-as-plus" /> <span>New {{ item }}</span>
      </button>
    </span>
  </div>
</template>
