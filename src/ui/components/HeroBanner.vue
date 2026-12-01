<script setup lang="ts">
// Overview's banner: why Atscript OData, one advantage at a time. The slides turn every 6 s, but not while the banner
// is hovered or has the focus, while the tab is hidden, or under reduced motion; choosing one with its dot stops them.
import { useDocumentVisibility, useElementHover, useFocusWithin, useIntervalFn, usePreferredReducedMotion } from "@vueuse/core";
import { ref, watchEffect } from "vue";

const slides = [
  ["Typed from $metadata", "Models, value helps and operations are generated from the service. Every filter, select and aggregate is checked as you type."],
  ["Screens from annotations", "Labels, value helps and field rules come from the service's annotations. Atscript UI turns them into tables, filters and forms."],
  ["Customize any field", "Put your own component on a form field or a table cell; the rest stays generated. This app's look is a palette, two fonts and a few images."],
  ["Browser or server", "Call the service from the page, or put a Moost server in front with your own users and rules. Your screens stay the same."],
  ["OData v2 and v4", "Batches, version tokens, actions and messages by field, with nothing to change on the service."],
];
const at = ref(0);
const chosen = ref(false); // a dot was used: the slides stay put
const hero = ref<HTMLElement>();
const hovered = useElementHover(hero);
const { focused } = useFocusWithin(hero);
const tab = useDocumentVisibility();
const motion = usePreferredReducedMotion();
const { pause, resume } = useIntervalFn(() => (at.value = (at.value + 1) % slides.length), 6000, { immediate: false });
watchEffect(() => (!chosen.value && !hovered.value && !focused.value && tab.value === "visible" && motion.value === "no-preference" ? resume() : pause()));
const choose = (i: number) => ((at.value = i), (chosen.value = true));
</script>

<template>
  <section ref="hero" class="card banner dark" aria-roledescription="carousel" aria-label="Why Atscript OData">
    <p class="eyebrow">Atscript OData</p>
    <!-- every slide in one grid cell, the current one visible: the area is as tall as the longest at any width. Each
         slide's title is the banner's headline -->
    <div class="slides" :aria-live="chosen ? 'polite' : 'off'">
      <div v-for="([title, text], i) in slides" :key="title" role="group" aria-roledescription="slide" :aria-label="`${i + 1} of ${slides.length}`" :class="{ on: i === at }">
        <h2>{{ title }}</h2>
        <p>{{ text }}</p>
      </div>
    </div>
    <div class="hero-ft">
      <span class="dots">
        <button v-for="([title], i) in slides" :key="title" type="button" :aria-label="`${i + 1} of ${slides.length}: ${title}`" :aria-current="i === at" :class="{ on: i === at }" @click="choose(i)" />
      </span>
      <a class="scope-primary c8-filled btn" href="https://odata.atscript.dev" target="_blank" rel="noopener">Read the docs</a>
    </div>
  </section>
</template>
