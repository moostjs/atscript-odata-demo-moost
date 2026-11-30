<script setup lang="ts">
// The mark and the app's name, the screens, the theme toggle, and links to the docs and the source.
import { useDark } from "@vueuse/core";

import { nav } from "../routes";

const dark = useDark(); // `dark` on <html>: vunor's dark mode; follows the system until toggled
</script>

<template>
  <header class="hdr">
    <RouterLink to="/" class="brand"><img src="/favicon.svg" alt="" />Roastery</RouterLink>
    <nav class="main" aria-label="Screens">
      <RouterLink v-for="{ path, title } in nav" :key="path" :to="path" class="c8-flat" :class="{ 'scope-primary c8-flat-selected': $route.path === path || $route.path.startsWith(`${path}/`) }">
        {{ title }}
      </RouterLink>
    </nav>
    <span class="spacer" />
    <button type="button" class="c8-flat btn btn-square" :aria-label="dark ? 'Light theme' : 'Dark theme'" @click="dark = !dark">
      <span :class="dark ? 'i-as-sun' : 'i-as-moon'" />
    </button>
    <a class="c8-flat btn" href="https://odata.atscript.dev/demo/moost" target="_blank" rel="noopener">Docs</a>
    <a class="c8-flat btn" href="https://github.com/moostjs/atscript-odata-demo-moost" target="_blank" rel="noopener">Source</a>
  </header>
</template>
