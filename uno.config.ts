// The whole look is this app's: one palette here, and vunor derives every surface from it, the app's own (the
// shortcuts below, by the class names the templates use) and Atscript UI's dialogs, menus and tables. The fonts and the
// brand's images are in src/styles/app.css and public/brand/. https://ui.atscript.dev/styling/
import { allShortcuts, asPresetVunor, defineShortcuts, mergeVunorShortcuts } from "@atscript/ui-styles";
import { presetVunorVue } from "@vunor/vue/preset";
import { defineConfig } from "unocss";
import { vunorShortcuts, whenCanHover } from "vunor/theme";

// Popups and dialogs come and go: a keyframe animation each way (keyframes in the preflight below), since reka-ui keeps
// a closing one mounted until its exit animation ends. Menus grow from their trigger; dialogs rise; overlays fade.
const motion = (name: string) => ({
  "motion-safe:data-[state=open]:": `[animation:app-${name}-in_150ms_ease-out]`,
  "motion-safe:data-[state=closed]:": `[animation:app-${name}-out_100ms_ease-in_forwards]`,
});
const dialogs = ["action-form", "config-dialog", "confirm-dialog", "filter-dialog", "preset-dialog", "value-help-dialog"];

const app = defineShortcuts({
  // The shell: panels are `layer-0` on the `layer-1` page. The header and Overview's banner carry `dark` in their
  // templates: vunor's dark layers apply inside them in both themes, an espresso band. The banner's headline (each
  // slide's title) is crema, as the wordmark; its eyebrow crema amber, its current dot too. The screen's link in the
  // header is vunor's own `c8-flat-selected`, in light caramel there
  hdr: "layer-0",
  banner: {
    "": "layer-0 scope-warn",
    "[&_h2]:": "text-scope-color-100",
    "[&_.eyebrow]:": "text-current-hl",
    "[&_.slides]:": "text-current/80",
    "[&_.dots_button]:before:": "bg-scope-color-100/35",
    "[&_.dots_.on]:before:": "bg-current-hl",
    [whenCanHover]: { "[&_.dots_button:not(.on):hover]:before:": "bg-scope-color-100/70" },
  },
  "page-hd": "[&_:is(p,.count)]:text-current/60",
  sheet: { "": "layer-0", "lt-lg:": "shadow-popup" }, // below 1024 px the sheet lies over the screen
  "sheet-hd": "[&_.kind]:text-current/60",
  "sheet-ft": "bg-current",
  stamp: "text-current/60",
  notice: "scope-warn surface-100",
  loading: "text-current/60",
  ftr: { "": "text-current/60", [whenCanHover]: { "[&_a:hover]:": "scope-primary text-current-hl" } },
  "toast-root": { "": "layer-0 shadow-popup", "[&.good]:": "current-hl-good-500", "[&.bad]:": "current-hl-error-500", "[&.calm]:": "current-hl-warn-500" },

  // Lists, records and the order page
  search: { "": "scope-primary layer-0 h-fingertip current-outline-hl", "focus-within:": "current-border-hl outline i8-apply-outline", "[&>span]:": "text-current/60", "[&>input]:placeholder:": "text-current/65" },
  "more-filters": "scope-primary text-current-hl",
  selcount: "scope-primary bg-current-hl/15 text-current-hl", // as Atscript UI's filter chips
  named: { [whenCanHover]: { "hover:": "scope-primary text-current-hl underline" } }, // the link to a record
  roast: { "[&_b]:": "scope-secondary bg-scope-color-500/25", "[&_b.on]:": "bg-scope-color-500" },
  pill: {
    "": "scope-grey surface-100", // Delivered
    "[&[data-status=N]]:": "scope-primary surface-700", // New, to confirm: the one solid pill
    "[&[data-status=C]]:": "scope-warn",
    "[&[data-status=S]]:": "scope-good",
    "[&[data-status=X]]:": "scope-error",
  },
  crumbs: { "": "text-current/60", "[&_a]:": "scope-primary text-current-hl" },
  "order-who": "text-current/80",
  figures: "[&_dt]:text-current/60",
  "items-hd": "[&_.count]:text-current/60",

  // Overview: bars in the roast caramel, the current month in crema amber
  stages: { "[&_li]:before:": "text-current/40", "[&_.meter]:": "scope-primary bg-current-hl" },
  months: { "[&_li]:": "scope-primary text-current/80", "[&_li.now]:": "scope-warn", "[&_.col]:": "bg-current-hl", "[&_.m]:": "text-current/60", "[&_.now_:is(.v,.m)]:": "text-current-hl" },
  best: { "[&_a]:before:": "scope-primary text-current-hl", "[&_small]:": "text-current/60", [whenCanHover]: { "[&_a:hover_b]:": "scope-primary text-current-hl" } },
  bars: { "[&_.bar]:": "scope-primary bg-current-hl" },

  // The custom form fields (components/forms/): the roast scale in the roast dots' colours, the switch, the chips
  // and the cup grade, a pill like the order statuses
  "roast-scale": { "[&_[role=radio]]:": "scope-secondary bg-scope-color-500/25", "[&_[role=radio].on]:": "bg-scope-color-500" },
  switch: { "": "scope-grey bg-scope-color-300 dark:bg-scope-color-700", "[&:is([aria-checked=true])]:": "scope-primary !bg-scope-color-600", "[&>span]:": "bg-scope-light-0 shadow-sm" },
  chips: { "[&_.chip]:": "scope-grey surface-100" },
  grade: { "": "scope-grey surface-100", "[&[data-grade=good]]:": "scope-secondary", "[&[data-grade=excellent]]:": "scope-primary", "[&[data-grade=outstanding]]:": "scope-good" },
  "line-total": "text-current/60",
  "about-dialog": { "[&_.powered]:": "scope-primary text-current-hl", "[&_.note]:": "text-current/60" },

  // Atscript UI's own hooks, overridden as the docs say: one variant key each, `!` to win over the baked utility,
  // `""` to drop the baked classes of that key
  "as-cell-number": "!font-inherit",
  // A changed field: no left rail (`""` drops it), its label in the primary highlight and a Changed pill after it,
  // styled as the status pills (the root already has `scope-primary` then; the label's own ::after is the required
  // " *").
  // https://ui.atscript.dev/forms/change-tracking#the-default-marker-and-how-to-restyle-it
  "as-default-field": {
    "[&:is([data-dirty])]:before:": "",
    "[&:is([data-dirty])_.as-field-label]:": "text-current-hl",
    "[&:is([data-dirty])_.as-field-header-content]:after:":
      "content-['Changed'] surface-100 inline-flex items-center h-[18px] px-[7px] rounded-full text-[11px] font-600 leading-none tracking-[0.01em]",
  },
  "as-table": { "[&_:is(th,td):not(.as-td-select)]:": "!px-[8px]" },
  "as-filter-field": "!min-w-0 !max-w-[20em]",
  "as-filter-field-search": { "": "!w-[4em] !min-w-[4em] transition-[width] duration-150", "[.as-filter-field:focus-within_&]:": "!w-[7.5em]", "[&[placeholder]]:": "!w-[7.5em]" },

  // Popups (Atscript UI's menus, popovers and dropdowns, and the toolbar's) grow from their trigger
  "popup-card": { "": "origin-[var(--reka-popper-transform-origin)]", ...motion("pop") },
  // Dialogs rise over a dimmed page: espresso in light; in dark, black over the espresso page (the dialogs are its
  // darkest layer already). Atscript UI's overlay is black at 30 %: `!` beats it
  ...Object.fromEntries(dialogs.flatMap((name) => [[`as-${name}-content`, motion("rise")], [`as-${name}-overlay`, { "": "!bg-neutral-dark-0/58 dark:!bg-black/68", ...motion("fade") }]])),
});

export default defineConfig({
  presets: [
    ...asPresetVunor({
      baseRadius: "8px",
      palette: {
        // Roastery's coffee: primary a roast caramel; neutral an espresso and grey a roasted taupe, the page's warm paper
        // and Atscript UI's dialogs and tables; secondary the kraft of a coffee bag; warn the amber of crema, kept as
        // bright as a yellow is (less flatness); error a coffee cherry; good a coffee leaf
        colors: { primary: "#a5592a", neutral: "#3a2418", grey: "#76645a", secondary: "#c49b68", warn: { color: "#e3a33a", flatness: 0.5 }, error: "#c0283a", good: "#3c7d46" },
        darkest: 0.16, // a deep espresso dark theme
        layersDepth: 0.1, // the page a shade deeper than its panels: paper under cards
        layerPalette: { desaturate: 0.5, saturate: { dark: 0.3 } }, // paper, not cream; the darkest layers keep their brown
      },
    }),
    presetVunorVue(), // the styles of @vunor/vue's components: the toasts
  ],
  shortcuts: [vunorShortcuts(mergeVunorShortcuts([allShortcuts, app]))],
  preflights: [
    {
      getCSS: () => `
        @keyframes app-pop-in { from { opacity: 0; scale: 0.96; } }
        @keyframes app-pop-out { to { opacity: 0; scale: 0.96; } }
        @keyframes app-rise-in { from { opacity: 0; translate: 0 8px; } }
        @keyframes app-rise-out { to { opacity: 0; translate: 0 8px; } }
        @keyframes app-fade-in { from { opacity: 0; } }
        @keyframes app-fade-out { to { opacity: 0; } }`,
    },
  ],
});
