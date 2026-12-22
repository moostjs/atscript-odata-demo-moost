<script setup lang="ts">
// Tasting notes as chips. The field stays one comma-separated string ("red grape, hibiscus, cane sugar"); each note
// is a chip. Enter or a comma adds what was typed (so does leaving the field), Backspace in the empty input takes the
// last chip off, and each chip has a remove button. It writes the notes back joined with ", ", trimmed and without
// repeats; no notes is "". On Coffee's notes by `@ui.form.component 'tags'`; AsFieldShell draws the label, the error
// and the change marker, and the chips sit in Atscript UI's own input chrome (`as-input-shell`).
// https://ui.atscript.dev/forms/custom-components
import { AsFieldShell, type TAsComponentProps } from "@atscript/vue-form";
import { computed, ref } from "vue";

const props = defineProps<TAsComponentProps<string | null | undefined>>();
const typed = ref("");
const input = ref<HTMLInputElement>();
const split = (text: string) => text.split(",").map((note) => note.trim()).filter(Boolean);
const notes = computed(() => split(props.model.value ?? ""));
const write = (next: string[]) => (props.model.value = [...new Set(next)].join(", "));

function add() {
  if (split(typed.value).length) write([...notes.value, ...split(typed.value)]);
  typed.value = "";
}

function remove(note: string) {
  write(notes.value.filter((other) => other !== note));
  input.value?.focus();
}

function onInput(event: Event) {
  typed.value = (event.target as HTMLInputElement).value;
  if (typed.value.includes(",")) add(); // a comma typed or pasted
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === "Enter") {
    event.preventDefault(); // a note, not a submit
    add();
  } else if (event.key === "Backspace" && !props.readonly && typed.value === "" && notes.value.length) {
    event.preventDefault();
    write(notes.value.slice(0, -1));
  }
}

/** What was typed is kept once focus leaves the field, which then validates. */
function onFocusout(event: FocusEvent) {
  if ((event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null)) return;
  add();
  props.onBlur();
}
</script>

<template>
  <AsFieldShell v-bind="$props">
    <template #default="{ inputId }">
      <div class="as-input-shell chips" :class="{ error: !!error }" @focusout="onFocusout" @click.self="input?.focus()">
        <span v-for="note in notes" :key="note" class="chip">
          {{ note }}
          <button v-if="!readonly" type="button" :aria-label="`Remove ${note}`" :disabled="disabled" @click="remove(note)">
            <span class="i-as-close" aria-hidden="true" />
          </button>
        </span>
        <input
          :id="inputId"
          ref="input"
          type="text"
          autocomplete="off"
          enterkeyhint="enter"
          :value="typed"
          :placeholder="notes.length ? '' : (placeholder ?? 'Add a note')"
          :disabled="disabled"
          :readonly="readonly"
          :aria-invalid="!!error || undefined"
          :aria-describedby="ariaDescribedBy"
          @input="onInput"
          @keydown="onKeydown"
        />
      </div>
    </template>
  </AsFieldShell>
</template>
