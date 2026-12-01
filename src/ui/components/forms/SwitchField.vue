<script setup lang="ts">
// A boolean as a switch, laid out as a settings row: the label on the left, the switch on the right. On Coffee's
// active (On sale) by `@ui.form.component 'switch'` in src/model/roastery.ui.as; RecordForm.vue registers the name.
// AsFieldShell draws the label, the error and the change marker and wires their ids; this draws only the control.
// It always writes true or false: a null reads as off, and there is no unset ×.
// https://ui.atscript.dev/forms/customization#level-3-wrap-with-asfieldshell
import { AsFieldShell, type TAsComponentProps } from "@atscript/vue-form";

const props = defineProps<TAsComponentProps<boolean | null | undefined>>();
const toggle = () => (props.model.value = props.model.value !== true);
</script>

<template>
  <AsFieldShell v-bind="$props" field-class="switch-field" hide-optional-clear hide-empty-placeholder>
    <template #default="{ inputId }">
      <button
        :id="inputId"
        type="button"
        role="switch"
        class="switch as-hit-area"
        :aria-checked="model.value === true"
        :aria-invalid="!!error || undefined"
        :aria-describedby="ariaDescribedBy"
        :disabled="disabled || readonly"
        @click="toggle"
        @blur="onBlur"
      >
        <span />
      </button>
    </template>
  </AsFieldShell>
</template>
