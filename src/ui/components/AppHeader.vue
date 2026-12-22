<script setup lang="ts">
// The wordmark, the screens, what the app adds (the slot), the theme toggle and About. `dark` on the header: vunor's
// dark layers inside it in both themes, an espresso band.
import { useDark } from "@vueuse/core";

import { nav } from "../routes";
import AboutDialog from "./AboutDialog.vue";

const dark = useDark(); // `dark` on <html>: vunor's dark mode; follows the system until toggled
</script>

<template>
  <header class="hdr dark">
    <RouterLink to="/" class="brand"><img src="/brand/roastery.svg" alt="Roastery" width="131" height="23" /></RouterLink>
    <nav class="main" aria-label="Screens">
      <RouterLink v-for="{ path, title } in nav" :key="path" :to="path" class="c8-flat" :class="{ 'scope-primary c8-flat-selected': $route.name && ($route.path === path || $route.path.startsWith(`${path}/`)) }">
        {{ title }}
      </RouterLink>
    </nav>
    <span class="spacer" />
    <slot />
    <button type="button" class="c8-flat btn btn-square" :aria-label="dark ? 'Light theme' : 'Dark theme'" @click="dark = !dark">
      <span :class="dark ? 'i-as-sun' : 'i-as-moon'" />
    </button>
    <AboutDialog />
  </header>
</template>
