<script setup lang="ts">
// A coffee's cell: its bag, then its name with its ID, as the default cell arranges them. Read the row live.
import { arrangeText } from "@atscript/ui";

import LabelArt from "./LabelArt.vue";

defineProps<{ row: Record<string, unknown> }>();
</script>

<template>
  <td><span class="named"><LabelArt :row />{{ arrangeText(String(row.ID), row.name) }}</span></td>
</template>
