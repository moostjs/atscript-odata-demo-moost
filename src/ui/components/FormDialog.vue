<script setup lang="ts">
// A form in a dialog, as Atscript UI's own action dialogs: it stays open until the run succeeds, and the service's
// messages land on its fields, any other above them.
import { ClientError } from "@atscript/db-client";
import { FORM_ERROR_KEY, serverErrors, validatorErrorsToMap } from "@atscript/ui";
import { AsForm, createAsFormDef, createDefaultTypes, focusFirstField } from "@atscript/vue-form";
import { DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from "reka-ui";
import { computed, ref, shallowRef, watch } from "vue";

import { closeDialog, dialog } from "../lib/dialog";
import { errorText } from "../lib/toasts";

const types = createDefaultTypes();
const errors = ref<Record<string, string>>({});
const busy = ref(false);
const shown = shallowRef(dialog.value); // the last request, still shown while the dialog animates out
const form = computed(() => {
  if (!shown.value) return undefined;
  const built = createAsFormDef(shown.value.type);
  Object.assign(built.formData.value as object, shown.value.data);
  return built;
});
watch(dialog, (request) => {
  errors.value = {};
  if (request) shown.value = request;
});

async function submit(data: unknown) {
  if (busy.value) return; // Submit stays focusable while it is off
  const request = dialog.value!;
  busy.value = true;
  try {
    await request.submit(data);
    closeDialog();
  } catch (error) {
    errors.value = error instanceof ClientError ? validatorErrorsToMap(serverErrors(error.errors, { type: request.type, data })) : {};
    if (Object.keys(errors.value).length === 0) errors.value = { [FORM_ERROR_KEY]: errorText(error) };
  } finally {
    busy.value = false;
  }
}

function focusInto(content: HTMLElement) {
  content.focus({ preventScroll: true });
  focusFirstField(content);
}
</script>

<template>
  <DialogRoot :open="!!dialog" @update:open="closeDialog">
    <DialogPortal>
      <DialogOverlay class="as-action-form-overlay" />
      <DialogContent v-if="shown && form" class="as-action-form-content" @open-auto-focus.prevent="focusInto($event.target as HTMLElement)">
        <header class="as-action-form-header">
          <DialogTitle class="as-action-form-title">{{ shown.title }}</DialogTitle>
          <DialogClose type="button" class="as-action-form-close" aria-label="Close"><span class="i-as-close" aria-hidden="true" /></DialogClose>
        </header>
        <div class="as-action-form-body">
          <DialogDescription class="as-sr-only">{{ shown.title }}</DialogDescription>
          <!-- loading: the form is busy while the action runs, so it can't be sent twice, and keyboard focus returns where it was -->
          <AsForm id="form-dialog" :def="form.def" :form-data="form.formData" :types :errors :loading="busy" hide-root-title hide-submit @submit="submit" />
        </div>
        <footer class="as-action-form-footer">
          <DialogClose type="button" class="as-action-form-cancel">Cancel</DialogClose>
          <button type="submit" form="form-dialog" class="as-action-form-submit" :aria-disabled="busy">{{ shown.submitText }}</button>
        </footer>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
