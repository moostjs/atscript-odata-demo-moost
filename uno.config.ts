// Atscript UI's styles over vunor. The palette is set once, here; every surface reads vunor's layers and scopes from
// it: the app's own (the shortcuts below, by the class names the templates use) and Atscript UI's dialogs, menus and
// tables. https://ui.atscript.dev/styling/
import { allShortcuts, asPresetVunor, defineShortcuts, mergeVunorShortcuts } from "@atscript/ui-styles";
import { defineConfig } from "unocss";
import { vunorShortcuts, whenCanHover } from "vunor/theme";

const app = defineShortcuts({
  // Text in a scope's colour that reads on both themes (700 on light, 300 on dark)
  accent: { "": "text-scope-color-700", "dark:": "text-scope-color-300" },

  // The shell: panels are `layer-0` on the `layer-1` page
  hdr: "layer-0",
  "page-hd": "[&_:is(p,.count)]:text-current/60",
  sheet: { "": "layer-0", "lt-lg:": "shadow-popup" }, // below 1024 px the sheet lies over the screen
  "sheet-hd": "[&_.kind]:text-current/60",
  "sheet-ft": "bg-current",
  stamp: "text-current/60",
  notice: "scope-warn surface-100",
  ftr: "text-current/60",
  "toast-root": { "": "layer-0 shadow-popup", "[&.good]:": "current-hl-good-500", "[&.bad]:": "current-hl-error-500", "[&.calm]:": "current-hl-warn-500" },

  // Lists, records and the order page
  search: { "": "scope-primary layer-0 h-fingertip current-outline-hl", "focus-within:": "current-border-hl outline i8-apply-outline", "[&>span]:": "text-current/60" },
  "more-filters": "scope-primary accent",
  selcount: "scope-primary bg-current-hl/15 accent", // as Atscript UI's filter chips
  roast: { "[&_b]:": "scope-secondary bg-scope-color-500/25", "[&_b.on]:": "bg-scope-color-500" },
  pill: {
    "": "scope-grey surface-100", // Delivered
    "[&[data-status=N]]:": "scope-primary",
    "[&[data-status=C]]:": "scope-good",
    "[&[data-status=S]]:": "scope-secondary",
    "[&[data-status=X]]:": "scope-error",
  },
  crumbs: { "": "text-current/60", "[&_a]:": "scope-primary accent" },
  "order-who": "text-current/80",
  figures: "[&_dt]:text-current/60",
  "items-hd": "[&_.count]:text-current/60",

  // Overview: bars in the brand's violet, the current month in amber
  stages: { "[&_li]:before:": "text-current/40", "[&_.meter]:": "scope-primary bg-current-hl" },
  months: { "[&_li]:": "scope-primary text-current/80", "[&_li.now]:": "scope-warn", "[&_.col]:": "bg-current-hl", "[&_.m]:": "text-current/60", "[&_.now_:is(.v,.m)]:": "accent" },
  best: { "[&_a]:before:": "scope-primary accent", "[&_small]:": "text-current/60", [whenCanHover]: { "[&_a:hover_b]:": "scope-primary accent" } },
  bars: { "[&_.bar]:": "scope-primary bg-current-hl" },

  // Atscript UI's own hooks, overridden as the docs say: one variant key each, `!` to win over the baked utility
  "as-cell-number": "!font-inherit",
  "as-table": { "[&_:is(th,td):not(.as-td-select)]:": "!px-[8px]" },
  "as-filter-field": "!min-w-0 !max-w-[20em]",
  "as-filter-field-search": { "": "!w-[4em] !min-w-[4em] transition-[width] duration-150", "[.as-filter-field:focus-within_&]:": "!w-[7.5em]", "[&[placeholder]]:": "!w-[7.5em]" },
});

export default defineConfig({
  presets: asPresetVunor({
    baseRadius: "8px",
    palette: {
      // neutral and grey are the brand's violet, so the page and Atscript UI's dialogs share the table's tint;
      // secondary is the kraft of a coffee bag; warn is an amber kept as bright as a yellow is (less flatness)
      colors: { primary: "#471aec", neutral: "#3d22c4", grey: "#6b6490", secondary: "#c49b68", warn: { color: "#f2a516", flatness: 0.5 }, error: "#d3204c", good: "#17885a" },
      darkest: 0.18, // a deep violet dark theme
      layerPalette: { desaturate: 0.5, saturate: { dark: 0, light: 0 } }, // layers keep half the hue, the ends included
    },
  }),
  shortcuts: [vunorShortcuts(mergeVunorShortcuts([allShortcuts, app]))],
});
