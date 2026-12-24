<script setup lang="ts">
// A cup score with its SCA grade beside it, which follows what is typed: below 80 "Below specialty", then
// "Very good", "Excellent" from 85 and "Outstanding" from 90. On Coffee's score by `@ui.form.component 'cup-score'`.
// The number goes through useAsDecimal, as in the default decimal input: read and written in the user's locale, kept
// as a decimal string, and emptied it writes the field's emptiedValue (null on an edit form, so a save clears the
// score; unset on a new coffee's). The grade is tied to the input by aria-describedby.
// https://ui.atscript.dev/forms/custom-components#useasdate-useasnumber-useasdecimal-useasdualinput
import { AsFieldShell, selectOnFocus, useAsDecimal, type TAsComponentProps } from "@atscript/vue-form";
import { computed, ref } from "vue";

const props = defineProps<TAsComponentProps<string | null | undefined>>();
const { displayValue, rawValue, setFromInput } = useAsDecimal({
  modelValue: () => props.model.value,
  scale: () => props.scale,
  storageScale: () => props.precisionScale,
  onCommit: (value) => (props.model.value = value === null ? (props.emptiedValue as null | undefined) : String(value)),
});
const typing = ref<string>(); // the text as typed while the input has focus; formatted once it leaves
const GRADES = [
  [90, "outstanding", "Outstanding"],
  [85, "excellent", "Excellent"],
  [80, "good", "Very good"],
  [0, "below", "Below specialty"],
] as const;
const grade = computed(() => (rawValue.value === "" ? undefined : GRADES.find(([from]) => Number(rawValue.value) >= from)));

function onFocus(event: FocusEvent) {
  typing.value = displayValue.value;
  selectOnFocus(event);
}

function onInput(event: Event) {
  typing.value = (event.target as HTMLInputElement).value;
  setFromInput(typing.value);
}

function onBlur() {
  typing.value = undefined;
  props.onBlur();
}
</script>

<template>
  <AsFieldShell v-bind="$props">
    <template #default="{ inputId }">
      <input
        :id="inputId"
        class="font-mono text-right"
        type="text"
        inputmode="decimal"
        autocomplete="off"
        :value="typing ?? displayValue"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly"
        :aria-required="required || undefined"
        :aria-invalid="!!error || undefined"
        :aria-describedby="[ariaDescribedBy, grade && `${inputId}-grade`].filter(Boolean).join(' ') || undefined"
        @focus="onFocus"
        @input="onInput"
        @blur="onBlur"
      />
      <span v-if="grade" :id="`${inputId}-grade`" class="grade" :data-grade="grade[1]">{{ grade[2] }}</span>
    </template>
  </AsFieldShell>
</template>
