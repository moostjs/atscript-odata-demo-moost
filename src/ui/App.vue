<script setup lang="ts">
// The shell: header, the routed screen, toasts, the form dialog, and a footer with a note on the sample data.
import VuAppToasts from "vunor/AppToasts";

import AppHeader from "./components/AppHeader.vue";
import FormDialog from "./components/FormDialog.vue";
import { service } from "./lib/service";
</script>

<template>
  <AppHeader />
  <main>
    <section v-if="service.down" class="card layer-0 message" role="alert">
      <h1>The service is not answering. Try again in a minute.</h1>
      <button type="button" class="scope-primary c8-filled btn" @click="$router.go(0)">Try again</button>
    </section>
    <!-- keyed by route name: the list screens share one component, so /coffees → /orders must remount it -->
    <RouterView v-else v-slot="{ Component, route: { name } }">
      <component :is="Component" v-if="Component" :key="name" />
      <p v-else class="loading" role="status">Loading…</p>
    </RouterView>
  </main>
  <VuAppToasts v-if="!service.down" />
  <FormDialog />
  <footer class="ftr">
    <span>Sample data, shared with everyone and reset every 30 minutes.</span>
    <a href="https://odata.atscript.dev" target="_blank" rel="noopener">Powered by <b>Atscript OData</b></a>
  </footer>
</template>
