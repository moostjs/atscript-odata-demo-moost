// Unsaved edits: whatever takes the form away (its Close, another row, a link, Back) asks first, and so does a reload.
import { useEventListener } from "@vueuse/core";
import { onBeforeRouteLeave, onBeforeRouteUpdate, type RouteLocationNormalized } from "vue-router";

/**
 * Call it in the form's component. `confirm` asks the user and resolves with true to leave. `recordOf` is what a
 * route shows in the form: a navigation that keeps it, such as a new filter in the URL, doesn't ask.
 */
export function useLeaveGuard(isDirty: () => boolean | undefined, confirm: () => Promise<boolean>, recordOf = (route: RouteLocationNormalized) => route.path) {
  const guard = (to: RouteLocationNormalized, from: RouteLocationNormalized) => !isDirty() || recordOf(to) === recordOf(from) || confirm();
  onBeforeRouteLeave(guard);
  onBeforeRouteUpdate(guard);
  useEventListener(window, "beforeunload", (event) => {
    if (isDirty()) event.preventDefault(); // the browser asks, in its own words
  });
}
