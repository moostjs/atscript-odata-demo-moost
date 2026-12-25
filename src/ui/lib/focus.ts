// The keyboard focus of a sheet or a dialog: into its first field as it opens, and back where it was as it closes.
// Atscript UI has focusFirstField() and rememberFocus() for dialogs: https://ui.atscript.dev/forms/own-ui#a-dialog-of-your-own
// These two differ where a sheet stays beside its table: an opened order item starts in Quantity, past its picked
// coffee, and closing leaves the focus on a row the user has clicked meanwhile.
import { onBeforeUnmount, type Ref } from "vue";

/** Focuses the first field of `root` that takes input, else its first button. A picker opens its list with the focus,
 *  so one that has a value is passed over. */
export async function focusFirstField(root?: Element | null): Promise<void> {
  const loading = () => [...root!.querySelectorAll(".as-ref-loading")].some((el) => el.checkVisibility()); // a hidden picker loads nothing
  while (root?.isConnected && loading()) await new Promise((next) => setTimeout(next, 50)); // a picker's input comes once its list is known
  const usable = [...(root?.querySelectorAll<HTMLElement>("input, select, textarea, button") ?? [])].filter((el) => {
    const picked = el.role === "combobox" && (el as HTMLInputElement).value;
    return !el.matches(":disabled, [readonly]") && !picked && el.checkVisibility();
  });
  (usable.find((el) => el.tagName !== "BUTTON") ?? usable[0])?.focus();
}

/** Gives the focus back to what had it when this component was made, unless the user has put it elsewhere by then.
 *  (reka-ui's dialogs do this themselves.) */
export function useFocusReturn(root: Ref<HTMLElement | undefined>): void {
  const opener = document.activeElement as HTMLElement | null;
  onBeforeUnmount(() => {
    const now = document.activeElement;
    // or it is still in the dialog that asked to leave or delete
    if (now === document.body || root.value?.contains(now) || now?.closest("[role=alertdialog]")) opener?.focus();
  });
}
