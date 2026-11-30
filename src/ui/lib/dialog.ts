// The one form dialog of the app (FormDialog.vue, in App.vue): an action's input, an operation's parameters.
import type { TAtscriptAnnotatedType, TAtscriptDataType } from "@atscript/typescript/utils";
import { shallowRef } from "vue";

/** A form for `type`: `data` prefills it, `submit` gets its values. */
export interface DialogRequest<T extends TAtscriptAnnotatedType = TAtscriptAnnotatedType> {
  title: string;
  submitText: string;
  type: T;
  data?: Partial<TAtscriptDataType<T>>;
  /** Runs on submit. A ClientError with messages by field keeps the dialog open with them. */
  submit(data: TAtscriptDataType<T>): Promise<unknown>;
}

export const dialog = shallowRef<DialogRequest | null>(null);
let closed = () => {};

/** Opens the dialog; resolves once it closes. */
export function openDialog<T extends TAtscriptAnnotatedType>(request: DialogRequest<T>): Promise<void> {
  dialog.value = request;
  return new Promise((resolve) => (closed = resolve));
}

export function closeDialog(): void {
  dialog.value = null;
  closed();
}
