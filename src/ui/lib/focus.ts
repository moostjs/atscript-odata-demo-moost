// The keyboard focus goes back where it was as a sheet closes. Atscript UI's rememberFocus() does it for a dialog; a
// sheet stays beside its table, so the focus also stays on a row the user has clicked meanwhile.
// https://ui.atscript.dev/forms/own-ui#a-dialog-of-your-own
import { onBeforeUnmount, type Ref } from "vue";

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
