// The current user, from the server (src/server/users.ts). What they may do with a set, its /meta says; the page asks
// for the role only where it adds something of its own ("Receive beans…" in routes.ts).
import { ref, shallowRef } from "vue";

import type { User } from "../../server/users";

export const me = shallowRef<{ user: User; users: User[] }>();
/** The server did not say who it is: the page has nothing to show, and App.vue says so. */
export const down = ref(false);
export const meRead = fetch("/api/me")
  .then(async (res) => (res.ok ? (me.value = await res.json()) : Promise.reject()))
  .catch(() => (down.value = true));

/** Another user: a new page, as every /meta it has read is the last user's. */
export function switchTo(id: string) {
  document.cookie = `user=${id}; path=/; max-age=31536000; samesite=lax`;
  location.assign("/");
}
