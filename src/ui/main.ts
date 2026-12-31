// The server has read the service's $metadata already, so the page mounts at once: each table and form reads its set's
// /meta.
import "@unocss/reset/tailwind.css";
import "virtual:uno.css";
import "./styles/app.css";
import { createApp } from "vue";
import { createRouter, createWebHistory } from "vue-router";

import App from "./App.vue";
import { routes } from "./routes";

createApp(App).use(createRouter({ history: createWebHistory(), routes })).mount("#app");
