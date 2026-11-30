<script setup lang="ts">
// A roast level (1 light to 5 dark) as five dots. The table reuses cells as it scrolls: read the row live.
import { computed } from "vue";

const props = defineProps<{ row: Record<string, unknown>; column: { path: string } }>();
const level = computed(() => Number(props.row[props.column.path] ?? 0));
</script>

<template>
  <td>
    <span class="roast" role="img" :aria-label="`Roast ${level} of 5`">
      <b v-for="dot in 5" :key="dot" :class="{ on: dot <= level }" />
    </span>
  </td>
</template>
