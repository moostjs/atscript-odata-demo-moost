// The app's fetch for the server's /api: it notices when the service behind it is not answering (App.vue then says
// so instead of a screen of errors), and says once, calmly, when the server asks the page to slow down. Nothing retries.
import { reactive } from "vue";

import { toast, toasts } from "./toasts";

export const service = reactive({ down: false });

export const serviceFetch: typeof fetch = async (input, init) => {
  // Only a read (a GET) can find the service down. A write that fails says so on its form or in a toast, and the
  // screen stays.
  const read = (init?.method ?? "GET") === "GET";
  const res = await fetch(input, init).catch((error) => {
    if (read && !init?.signal?.aborted) service.down = true; // a cancelled export says nothing about the service
    throw error;
  });
  // A 502, or a 503 or 504 that is not the service's own JSON answer: the service is not reachable.
  // It stays down until the page reloads: the screen it replaced made the calls.
  const unreachable = res.status === 502 || ([503, 504].includes(res.status) && !res.headers.get("content-type")?.includes("json"));
  if (read && unreachable) service.down = true;
  if (res.status === 429 && !toasts.value.some((t) => t.class === "calm")) {
    toast("calm", "Too many requests", `Try again in ${res.headers.get("retry-after") ?? "a few"} s.`);
  }
  return res;
};
