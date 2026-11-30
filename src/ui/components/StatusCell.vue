<script setup lang="ts">
// An order's status as a pill: its name, coloured by its code. The table reuses cells: read the row live.
defineProps<{ row: Record<string, unknown> }>();
</script>

<template>
  <td><span class="pill" :data-status="row.status_code">{{ row.statusName }}</span></td>
</template>
