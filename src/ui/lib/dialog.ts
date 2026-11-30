// The one form dialog of the app (FormDialog.vue, in App.vue): an action's input, an operation's parameters.
import type { TAtscriptAnnotatedType } from "@atscript/typescript/utils";
import { shallowRef } from "vue";

export interface DialogRequest {
  title: string;
  submitText: string;
  type: TAtscriptAnnotatedType;
  data?: Record<string, unknown>;
  /** Runs on submit. A ClientError with messages by field keeps the dialog open with them. */
  submit(data: Record<string, unknown>): Promise<unknown>;
}

export const dialog = shallowRef<DialogRequest | null>(null);
let closed = () => {};

/** Opens the dialog; resolves once it closes. */
export function openDialog(request: DialogRequest): Promise<void> {
  dialog.value = request;
  return new Promise((resolve) => (closed = resolve));
}

export function closeDialog(): void {
  dialog.value = null;
  closed();
}
