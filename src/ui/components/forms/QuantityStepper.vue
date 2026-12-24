<script setup lang="ts">
// An order item's kg as a stepper: − and + move to the previous or next 5 kg, never below the service's 1 kg, and the
// number can be typed too (the arrow keys step it). Under it, the line at this form's own price per kg, read from the
// sibling field with useAsData(): "30 kg × €14.80 = €444.00", or the kg alone while there is no price. On
// OrderItem's quantityKg by `@ui.form.component 'quantity'`; AsFieldShell draws the label, the error and the change
// marker. https://ui.atscript.dev/forms/custom-components#useasdata
import { formatDecimalForDisplay } from "@atscript/ui";
import { AsFieldShell, selectOnFocus, useAsData, type TAsComponentProps } from "@atscript/vue-form";
import { computed } from "vue";

const props = defineProps<TAsComponentProps<number | null | undefined>>();
const STEP = 5;
const MIN = 1;
const { siblingValue } = useAsData();
const price = siblingValue<decimal | null>("unitPrice");
const currency = siblingValue<string | null>("currency_code");
const kg = computed(() => props.model.value ?? undefined);
const lineId = `${props.inputId}-line`;

const step = (direction: 1 | -1) => {
  const from = kg.value ?? 0;
  const next = direction > 0 ? Math.floor(from / STEP) * STEP + STEP : Math.ceil(from / STEP) * STEP - STEP;
  props.model.value = Math.max(MIN, next);
};

function onInput(event: Event) {
  const input = event.target as HTMLInputElement;
  const digits = input.value.replace(/\D/g, "");
  input.value = digits; // only digits stay in the box
  props.model.value = digits ? Number(digits) : (props.emptiedValue as null | undefined);
}

const ARROWS: Record<string, 1 | -1> = { ArrowUp: 1, ArrowDown: -1 };
function onKeydown(event: KeyboardEvent) {
  const direction = ARROWS[event.key];
  if (!direction) return;
  event.preventDefault();
  step(direction);
}

const money = (value: decimal) => formatDecimalForDisplay({ value, currency: currency.value ?? undefined });
const line = computed(() => {
  if (kg.value === undefined) return "";
  if (price.value == null || price.value === "") return `${kg.value} kg`;
  return `${kg.value} kg × ${money(price.value)} = ${money((kg.value * Number(price.value)).toFixed(2))}`;
});
</script>

<template>
  <AsFieldShell v-bind="$props">
    <template #default="{ inputId }">
      <div class="stepper">
        <button v-if="!readonly" type="button" class="layer-0 c8-flat btn btn-square" aria-label="5 kg less" :aria-disabled="!kg || kg <= MIN" :disabled="disabled" @click="kg && kg > MIN && step(-1)">
          <span aria-hidden="true">−</span>
        </button>
        <input
          :id="inputId"
          type="text"
          inputmode="numeric"
          role="spinbutton"
          autocomplete="off"
          :value="kg ?? ''"
          :aria-valuenow="kg"
          :aria-valuemin="MIN"
          :disabled="disabled"
          :readonly="readonly"
          :aria-required="required || undefined"
          :aria-invalid="!!error || undefined"
          :aria-describedby="[ariaDescribedBy, line && lineId].filter(Boolean).join(' ') || undefined"
          @focus="selectOnFocus"
          @input="onInput"
          @keydown="onKeydown"
          @blur="onBlur"
        />
        <button v-if="!readonly" type="button" class="layer-0 c8-flat btn btn-square" aria-label="5 kg more" :disabled="disabled" @click="step(1)">
          <span aria-hidden="true">+</span>
        </button>
      </div>
    </template>
    <template #after-input>
      <p v-if="line" :id="lineId" class="line-total">{{ line }}</p>
    </template>
  </AsFieldShell>
</template>
