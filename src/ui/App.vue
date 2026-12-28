<script setup lang="ts">
// The shell: header with the user menu, the routed screen, toasts, the form dialog, and a footer with a note on the
// sample data.
import { useTitle } from "@vueuse/core";
import VuAppToasts from "@vunor/vue/AppToasts";
import { useRoute } from "vue-router";

import AppHeader from "./components/AppHeader.vue";
import FormDialog from "./components/FormDialog.vue";
import UserMenu from "./components/UserMenu.vue";
import { down } from "./lib/me";

const route = useRoute();
useTitle(() => [route.meta.title, route.params.id, "Roastery"].filter(Boolean).join(" · ")); // "Coffees · 3 · Roastery"
</script>

<template>
  <AppHeader><UserMenu /></AppHeader>
  <main>
    <!-- only when nothing could be loaded: a page that is open keeps its data without the service, and its tables and
         charts say from when they are. https://ui.atscript.dev/tables/offline -->
    <section v-if="down" class="card layer-0 message" role="alert">
      <h1>The service is not answering. Try again in a minute.</h1>
      <button type="button" class="scope-primary c8-filled btn" @click="$router.go(0)">Try again</button>
    </section>
    <!-- keyed by route name: the list screens share one component, so /coffees → /orders must remount it -->
    <RouterView v-else v-slot="{ Component, route: { name } }">
      <component :is="Component" v-if="Component" :key="name" />
      <p v-else class="loading" role="status">Loading…</p>
    </RouterView>
  </main>
  <VuAppToasts />
  <FormDialog />
  <footer class="ftr">
    <span>Sample data, shared with everyone and reset every 30 minutes.</span>
    <a href="https://odata.atscript.dev" target="_blank" rel="noopener">Powered by <b>Atscript OData</b></a>
  </footer>
</template>
