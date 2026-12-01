<script setup lang="ts">
// A roast level (1 light to 5 dark) as five dots, on Coffee's roastLevel (@ui.table.component 'roast'). The table
// reuses cells as it scrolls: read the row live.
import { computed } from "vue";

import type { Coffee } from "../../generated/roastery.as";

const props = defineProps<{ row: Partial<Coffee> }>();
const level = computed(() => props.row.roastLevel ?? 0);
</script>

<template>
  <td>
    <span class="roast" role="img" :aria-label="`Roast ${level} of 5`">
      <b v-for="dot in 5" :key="dot" :class="{ on: dot <= level }" />
    </span>
  </td>
</template>
