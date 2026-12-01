<script setup lang="ts">
// A coffee's cell: its bag, then its name with its ID, as the default cell arranges them. @ui.table.component 'coffee'
// puts it on Coffee's ID (src/model/roastery.ui.as), and so on CoffeeRow's, which extends Coffee. The row is
// partial: a page may not select every field.
import { arrangeText } from "@atscript/ui";

import type { Coffee } from "../../generated/roastery.as";
import LabelArt from "./LabelArt.vue";

defineProps<{ row: Partial<Coffee> }>();
</script>

<template>
  <td><span class="named"><LabelArt :row />{{ arrangeText(String(row.ID), row.name) }}</span></td>
</template>
