<script setup lang="ts">
// The actions on one record, as buttons: those offered on it now (availableActions(), which the generated base
// answers from the action-availability the $metadata declares), an input form where the action has one. Once one has
// run, the page reads the record again. https://odata.atscript.dev/guide/operations#the-controllers-module
import { getMetaEntry, type TDbActionInfo } from "@atscript/ui";
import { shallowRef } from "vue";

import { openDialog } from "../lib/dialog";
import { errorText, outcomeToast, toast, type Outcome } from "../lib/toasts";

const props = defineProps<{ url: string; row: Record<string, unknown> }>();
const emit = defineEmits<{ done: [] }>();

const { client, meta } = getMetaEntry(props.url);
const actions = shallowRef<TDbActionInfo[]>([]);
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
offered();

async function run(action: TDbActionInfo) {
  const call = async (input?: Record<string, unknown>) => {
    outcomeToast(action.label, (await client.action(action.name, [key], input)) as Outcome);
    emit("done");
    offered();
  };
  try {
    const type = action.inputForm && (await client.getActionForm(action.name));
    if (type) openDialog({ title: action.label, submitText: action.label, type, submit: call });
    else await call();
  } catch (error) {
    toast("bad", `${action.label} failed`, errorText(error));
  }
}
</script>

<template>
  <div class="actionbar">
    <button v-for="action in actions" :key="action.name" type="button" class="btn" :class="action === actions[0] ? 'scope-primary c8-filled' : 'c8-chrome'" @click="run(action)">
      {{ action.label }}{{ action.inputForm ? "…" : "" }}
    </button>
  </div>
</template>
