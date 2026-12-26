<script setup lang="ts">
// The actions on one record, as buttons: those offered on it now (availableActions(), which the generated base
// answers from the action-availability the $metadata declares), an input form where the action has one. Once one has
// run, or was refused, the page reads the record again, and the new row its actions.
// https://odata.atscript.dev/guide/operations-server#the-controllers-module
import { getMetaEntry, type TDbActionInfo } from "@atscript/ui";
import { ref, shallowRef, watch } from "vue";

import { openDialog } from "../lib/dialog";
import { errorText, outcomeToast, toast, type Outcome } from "../lib/toasts";

const props = defineProps<{ url: string; row: Record<string, unknown> }>();
const emit = defineEmits<{ done: [] }>();

const { client, meta } = getMetaEntry(props.url);
const actions = shallowRef<TDbActionInfo[]>([]);
const busy = ref(false);
let key: Record<string, unknown> = {};

/** The actions the service offers on the record now; none when that cannot be read. */
async function offered() {
  try {
    const { primaryKeys, actions: all } = await meta;
    key = { [primaryKeys[0]!]: props.row[primaryKeys[0]!] };
    const { actions: names } = await client.availableActions(key);
    actions.value = all.filter((action) => names.includes(action.name));
  } catch {
    actions.value = [];
  }
}
watch(() => props.row, offered, { immediate: true });

async function run(action: TDbActionInfo) {
  if (busy.value) return; // a double click runs it once
  const call = async (input?: Record<string, unknown>) => {
    try {
      outcomeToast(action.label, (await client.action(action.name, [key], input)) as Outcome);
    } finally {
      emit("done");
    }
  };
  busy.value = true;
  try {
    const type = action.inputForm && (await client.getActionForm(action.name));
    if (type) openDialog({ title: action.label, submitText: action.label, type, submit: call });
    else await call();
  } catch (error) {
    toast("bad", `${action.label} failed`, errorText(error));
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <div class="actionbar">
    <button v-for="action in actions" :key="action.name" type="button" class="btn" :class="action === actions[0] ? 'scope-primary c8-filled' : 'c8-chrome'" :aria-disabled="busy" @click="run(action)">
      {{ action.label }}{{ action.inputForm ? "…" : "" }}
    </button>
  </div>
</template>
