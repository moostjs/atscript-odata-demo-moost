<script setup lang="ts">
// About, from the header: what Roastery is, and where to read how it is built. A dialog in Atscript UI's dialog shell,
// as FormDialog.vue; reka-ui's dialog closes on Esc and gives the focus back to About.
import { DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle, DialogTrigger } from "reka-ui";
</script>

<template>
  <DialogRoot>
    <DialogTrigger class="c8-flat btn">About</DialogTrigger>
    <DialogPortal>
      <DialogOverlay class="as-action-form-overlay" />
      <DialogContent class="as-action-form-content about-dialog">
        <header class="as-action-form-header">
          <DialogTitle class="as-action-form-title">About Roastery</DialogTitle>
          <DialogClose class="as-action-form-close" aria-label="Close"><span class="i-as-close" aria-hidden="true" /></DialogClose>
        </header>
        <div class="as-action-form-body">
          <img src="/brand/latte.webp" alt="" width="136" height="136" />
          <a class="powered" href="https://odata.atscript.dev" target="_blank" rel="noopener">Powered by Atscript OData</a>
          <DialogDescription>A sample back office for a coffee roaster: its coffees, the cafés that buy them, their orders and the sales.</DialogDescription>
          <p class="note">Sample data, shared with everyone and reset every 30 minutes.</p>
        </div>
        <footer class="as-action-form-footer">
          <a class="c8-flat btn" href="https://github.com/moostjs/atscript-odata-demo-moost" target="_blank" rel="noopener">Source code</a>
          <a class="scope-primary c8-filled btn" href="https://odata.atscript.dev/demo/moost" target="_blank" rel="noopener">How this app is built</a>
        </footer>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
