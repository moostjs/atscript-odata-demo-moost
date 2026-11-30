<script setup lang="ts">
// A coffee's bag drawn from its row, no image files. The sticker carries the origin code in the
// process's colour (washed violet, natural white, honey amber, anaerobic ink); five beans show the roast.
import { computed } from "vue";

import type { Coffee } from "../../generated/roastery.as";

const props = defineProps<{ row: Partial<Pick<Coffee, "origin_code" | "process_code" | "roastLevel">> }>();
// A printed label: the palette's fixed colours, the same in both themes.
const stickers: Record<string, [fill: string, ink: string]> = {
  W: ["fill-primary-700", "fill-white"],
  N: ["fill-white", "fill-primary-700"],
  H: ["fill-warn-500", "fill-warn-900"],
  A: ["fill-neutral-900", "fill-white"],
};
const sticker = computed(() => stickers[String(props.row.process_code)] ?? ["fill-white", "fill-neutral-600"]);
const roast = computed(() => Number(props.row.roastLevel ?? 0));
</script>

<template>
  <svg class="label-art" viewBox="0 0 30 38" aria-hidden="true">
    <path d="M3.5 6h23l1.6 29.2a2 2 0 0 1-2 2.1H3.9a2 2 0 0 1-2-2.1z" class="fill-secondary-400" />
    <rect x="3" y="1.5" width="24" height="5.5" rx="1.2" class="fill-secondary-700" />
    <path d="M5 4.25h20" stroke="#fff" stroke-opacity="0.55" stroke-width="0.7" stroke-dasharray="1.2 1" />
    <circle cx="15" cy="18.5" r="8" stroke="#fff" stroke-opacity="0.9" :class="sticker[0]" />
    <text x="15" y="18.6" :class="sticker[1]">{{ row.origin_code }}</text>
    <ellipse v-for="bean in 5" :key="bean" :cx="6 + bean * 3" cy="31.5" rx="1.05" ry="1.45" class="fill-secondary-900" :fill-opacity="bean <= roast ? 0.9 : 0.22" />
  </svg>
</template>
