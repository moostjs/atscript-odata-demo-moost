<script setup lang="ts">
// An order's status as a pill: its name, coloured by its code. @ui.table.component 'status' puts it on Order's
// status_code (src/model/roastery.ui.as). The row is partial: a page may not select every field.
import type { Order } from "../../generated/roastery.as";

defineProps<{ row: Partial<Order> }>();
</script>

<template>
  <td><span class="pill" :data-status="row.status_code">{{ row.statusName }}</span></td>
</template>
