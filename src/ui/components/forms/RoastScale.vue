<script setup lang="ts">
// The roast level, 1 to 5, as five segments from light to dark, filled up to the chosen one in the colours of the
// table's roast dots (RoastCell.vue), and the chosen roast named beside them. On Coffee's roastLevel by
// `@ui.form.component 'roast-scale'`. A radio group: Tab reaches the chosen roast, the arrow keys move it, Home and
// End go to either end. AsFieldShell draws the label, the error and the change marker.
// https://ui.atscript.dev/forms/custom-components#accessibility-checklist
import { AsFieldShell, type TAsComponentProps } from "@atscript/vue-form";
import { computed, ref } from "vue";

const props = defineProps<TAsComponentProps<number | null | undefined>>();
const ROASTS = ["Light", "Medium-light", "Medium", "Medium-dark", "Dark"];
const level = computed(() => props.model.value ?? 0);
const radios = ref<HTMLButtonElement[]>([]);
const KEYS: Record<string, (at: number) => number> = {
  ArrowRight: (at) => at + 1,
  ArrowDown: (at) => at + 1,
  ArrowLeft: (at) => at - 1,
  ArrowUp: (at) => at - 1,
  Home: () => 1,
  End: () => ROASTS.length,
};

function choose(roast: number) {
  const next = Math.min(ROASTS.length, Math.max(1, roast));
  props.model.value = next;
  radios.value[next - 1]?.focus();
}

function onKeydown(event: KeyboardEvent) {
  const move = KEYS[event.key];
  if (!move || props.disabled || props.readonly) return;
  event.preventDefault();
  choose(move(level.value || 1));
}

/** Validates once focus leaves the five, not between them. */
function onFocusout(event: FocusEvent) {
  if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null)) props.onBlur();
}
</script>

<template>
  <AsFieldShell v-bind="$props">
    <template #default="{ inputId }">
      <div
        class="roast-scale"
        role="radiogroup"
        :aria-label="label"
        :aria-describedby="ariaDescribedBy"
        :aria-required="required || undefined"
        :aria-invalid="!!error || undefined"
        @keydown="onKeydown"
        @focusout="onFocusout"
      >
        <span class="roast-steps">
          <button
            v-for="(name, i) in ROASTS"
            :id="i + 1 === (level || 1) ? inputId : undefined"
            :key="name"
            :ref="(el) => (radios[i] = el as HTMLButtonElement)"
            type="button"
            role="radio"
            :class="{ on: i < level }"
            :aria-checked="i + 1 === level"
            :aria-label="name"
            :title="name"
            :tabindex="i + 1 === (level || 1) ? 0 : -1"
            :disabled="disabled || readonly"
            @click="choose(i + 1)"
          />
        </span>
        <span class="roast-name" aria-hidden="true">{{ level ? `${level} · ${ROASTS[level - 1]}` : "" }}</span>
      </div>
    </template>
  </AsFieldShell>
</template>
