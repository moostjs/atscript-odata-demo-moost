<script setup lang="ts">
// One record in a side sheet, or in a card on its own page, its form built from the set's /meta. "new" creates one.
// A save sends only the changed fields, with the row's version token, which the server passes on. If someone changed
// the row since, the save is refused: read it again and keep the user's edits on top. A message the service puts on
// a field shows there. Leaving unsaved edits asks first (lib/leave-guard.ts).
// https://odata.atscript.dev/guide/version-tokens, https://odata.atscript.dev/guide/errors#messages-by-field
import { ClientError, VersionMismatchError } from "@atscript/db-client";
import { FORM_ERROR_KEY, getMetaEntry, serverErrors, validatorErrorsToMap, type FormDef, type FormObjectFieldDef, type MetaResponse } from "@atscript/ui";
import { AsForm, createAsFormDef, createDefaultTypes, focusFirstField, type AsFormExposed } from "@atscript/vue-form";
import { useTableContextOptional } from "@atscript/vue-table";
import { onKeyStroke } from "@vueuse/core";
import { computed, nextTick, ref, shallowRef } from "vue";

import { useFocusReturn } from "../lib/focus";
import { useLeaveGuard } from "../lib/leave-guard";
import { errorText, toast } from "../lib/toasts";
import CupScore from "./forms/CupScore.vue";
import QuantityStepper from "./forms/QuantityStepper.vue";
import RoastScale from "./forms/RoastScale.vue";
import SwitchField from "./forms/SwitchField.vue";
import TagsField from "./forms/TagsField.vue";

type Row = Record<string, unknown>;
/** `locked`: the service takes no change to the record any more, so the form only shows it. */
const props = defineProps<{ url: string; id: string; item: string; name: string; sheet?: boolean; locked?: boolean; preset?: Row }>();
const emit = defineEmits<{ close: []; saved: [id?: unknown]; loaded: [row: Row] }>();
defineExpose({ reread });

const entry = getMetaEntry(props.url); // the set's client, /meta and type, loaded once per set and shared with its table
const table = useTableContextOptional(); // the table the form sits in: its confirm dialog asks before a delete, or before edits are lost
const client = entry.client;
const types = createDefaultTypes();
// The app's own field components, by the names `@ui.form.component` gives fields in src/model/roastery.ui.as.
// https://ui.atscript.dev/forms/customization
const components = { switch: SwitchField, "roast-scale": RoastScale, tags: TagsField, "cup-score": CupScore, quantity: QuantityStepper };
const creating = props.id === "new";
const key: Row = {};
const meta = shallowRef<MetaResponse>();
const form = shallowRef<{ def: FormDef; formData: { value: Row } }>();
const asForm = ref<AsFormExposed<{ value: Row }> | null>(null);
const errors = ref<Record<string, string>>({});
const saving = ref(false);
const notice = ref("");
const failed = ref(""); // why the record could not be read
const root = ref<HTMLElement>();
const title = computed(() => (creating ? `New ${props.item}` : String(form.value?.formData.value[props.name] ?? "")));
// Also where /meta offers no write (to this user)
const readOnly = computed(() => props.locked || (meta.value && !meta.value.crud[creating ? "insert" : "update"]));
// The form's fields: a new record's without the computed ones (Sold), which have no value yet; a locked one's as the
// computed ones are, read-only and never sent.
const def = computed(() => {
  const whole = form.value?.def;
  if (!whole || !(creating || readOnly.value)) return whole;
  const fields = creating ? whole.fields.filter((field) => !field.derived) : whole.fields.map((field) => ({ ...field, derived: true as const }));
  const shown: FormDef = { ...whole, fields, mainFields: fields };
  shown.rootField = { ...whole.rootField, objectDef: shown } as FormObjectFieldDef;
  return shown;
});
// When the row last changed
const stamp = computed(() => {
  const row = form.value?.formData.value;
  if (creating || !row?.modifiedAt) return "";
  return `Changed ${new Date(String(row.modifiedAt)).toLocaleString([], { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}`;
});

onKeyStroke("Escape", (event) => {
  if (props.sheet && !event.defaultPrevented && !document.querySelector("[role=listbox], [role=menu], [role=dialog], [role=alertdialog]")) emit("close"); // a picker or dialog closes first
});

useFocusReturn(root);
useLeaveGuard(
  () => asForm.value?.isDirty,
  async () => {
    const question = `Leave this ${props.item} without saving your changes?`;
    return table ? table.state.prompt(question, { confirmButton: "Leave", cancelButton: "Stay" }) : window.confirm(question);
  },
  (route) => (props.sheet ? `${route.path}?${route.query.item}` : route.path), // an order's items open by ?item=
);

async function read(): Promise<Row> {
  const row = await client.one(key);
  if (!row) throw new Error(`This ${props.item} is gone.`);
  emit("loaded", row);
  return row;
}

async function load() {
  meta.value = await entry.meta;
  key[meta.value.primaryKeys[0]!] = /^\d+$/.test(props.id) ? Number(props.id) : props.id;
  const mode = creating ? "create" : "edit";
  const built = createAsFormDef(await entry.type, undefined, { metaFields: meta.value.fields, versionColumn: meta.value.versionColumn, mode });
  if (!creating) built.formData.value = await read();
  else Object.assign(built.formData.value as Row, props.preset);
  form.value = built as typeof form.value;
  await nextTick();
  if (props.sheet || creating) {
    root.value?.focus({ preventScroll: true }); // focusFirstField() takes the focus from nothing outside the form
    focusFirstField(root.value);
  }
}
load().catch((error) => (failed.value = errorText(error)));

async function save(data: unknown) {
  errors.value = {};
  notice.value = "";
  saving.value = true;
  try {
    if (creating) {
      const { insertedId } = await client.insert(data as Row);
      toast("good", `Created ${props.item} ${insertedId}`);
      asForm.value!.rebase(); // nothing unsaved is left
      return emit("saved", insertedId);
    }
    const patch = asForm.value!.getPatch();
    if (Object.keys(patch).length === 0) return toast("calm", "Nothing to save", "No field has changed."); // getPatch() is empty when no field changed
    await client.update({ ...patch, ...key }); // the patch carries the token the row was read with
    emit("saved"); // the list reads again while the form does
    asForm.value!.rebaseOnto({ value: await read() }); // the new token, for the next save
    toast("good", `Saved ${title.value}`);
  } catch (error) {
    await refused(error);
  } finally {
    saving.value = false;
  }
}

async function remove() {
  if (!(await table?.state.prompt(`Delete this ${props.item}?`, { confirmButton: "Delete", scope: "error" }))) return;
  try {
    await client.remove(key);
    toast("good", `Deleted ${title.value}`);
    asForm.value!.rebase();
    emit("saved");
    emit("close");
  } catch (error) {
    await refused(error);
  }
}

/** The row changed through something else (its items, an action): its new values and token, the edits kept. */
async function reread() {
  try {
    asForm.value?.rebaseOnto({ value: await read() }, { conflict: "ours" });
    errors.value = {}; // they were about the row before; the next save tells what is still wrong
  } catch (error) {
    toast("bad", `Could not read the ${props.item} again`, errorText(error));
  }
}

/** A new record: leave it, as the sheet's X does. Else back to the row as last read (or saved): the form's
 *  change-tracking baseline. Its `isDirty` keeps the button off until there is an edit. */
function discard() {
  if (creating) return emit("close");
  asForm.value!.revert();
  errors.value = {};
  notice.value = "";
}

async function refused(error: unknown) {
  if (error instanceof VersionMismatchError) {
    await reread();
    notice.value = "Changed by someone else since you opened it. Your edits are kept on top of the new version; save again.";
  } else if (error instanceof ClientError) {
    const { def, formData } = form.value!;
    errors.value = validatorErrorsToMap(serverErrors(error.errors, { type: def.type, data: formData.value }));
    if (Object.keys(errors.value).length === 0) errors.value = { [FORM_ERROR_KEY]: error.message };
  } else {
    toast("bad", `Could not save the ${props.item}`, errorText(error));
  }
}
</script>

<template>
  <component :is="sheet ? 'aside' : 'section'" ref="root" tabindex="-1" :class="sheet ? 'sheet' : 'card layer-0 details'" :aria-label="title">
    <header v-if="sheet" class="sheet-hd">
      <span class="kind">{{ creating ? "New " : readOnly ? "" : "Edit " }}{{ item }}</span>
      <button type="button" class="c8-flat btn btn-square" aria-label="Close" @click="emit('close')"><span class="i-as-close" /></button>
    </header>
    <h2 class="sheet-title"><slot v-if="form" name="art" :row="form.formData.value" />{{ sheet ? title : "Details" }}</h2>
    <p v-if="notice" class="notice" role="status">{{ notice }}</p>
    <div v-if="failed" class="notice" role="alert">
      <p>{{ failed }}</p>
      <button type="button" class="c8-chrome btn" @click="emit('close')">Back to the list</button>
    </div>
    <p v-else-if="!form" class="loading" role="status">Loading…</p>
    <!-- loading: the form is busy while the save runs, so it can't be sent twice, and keyboard focus returns where it was -->
    <AsForm v-if="form && def" ref="asForm" class="sheet-form" :def :form-data="form.formData" :types :components :errors :loading="saving" track-changes hide-root-title @submit="save">
      <template #form.submit="{ isDirty }">
        <footer class="sheet-ft">
          <p v-if="stamp" class="stamp">{{ stamp }}</p>
          <template v-if="!readOnly">
            <button v-if="!creating && meta?.crud.remove" type="button" class="scope-error c8-outlined btn" @click="remove">Delete</button>
            <span class="spacer" />
            <button type="button" class="c8-flat btn" :disabled="!creating && !isDirty" @click="discard">{{ creating ? "Cancel" : "Discard" }}</button>
            <button type="submit" class="scope-primary c8-filled btn">{{ creating ? `Create ${item}` : "Save" }}</button>
          </template>
        </footer>
      </template>
    </AsForm>
  </component>
</template>
