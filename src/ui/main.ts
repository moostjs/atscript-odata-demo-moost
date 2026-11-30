// The page: Atscript UI's clients first (api.ts), then styles, the router and the app. The server has read the
// service's $metadata already, so the page mounts at once: each table and form reads its set's /meta.
import "./api";
import "@unocss/reset/tailwind.css";
import "@fontsource-variable/inter";
import "virtual:uno.css";
import "./styles/app.css";
import { createApp } from "vue";
import { createRouter, createWebHistory } from "vue-router";

import App from "./App.vue";
import { routes } from "./routes";

createApp(App).use(createRouter({ history: createWebHistory(), routes })).mount("#app");
