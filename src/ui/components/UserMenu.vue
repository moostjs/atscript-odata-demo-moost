<script setup lang="ts">
// Whose desk this is: two sample users, to switch between without a sign-in (src/server/users.ts).
import { DropdownMenuContent, DropdownMenuItemIndicator, DropdownMenuPortal, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuRoot, DropdownMenuTrigger } from "reka-ui";

import { me, switchTo } from "../lib/me";
</script>

<template>
  <DropdownMenuRoot v-if="me" :modal="false">
    <DropdownMenuTrigger class="c8-flat btn" :aria-label="`User: ${me.user.name}, ${me.user.title}`">{{ me.user.name }} <span class="i-as-chevron-down" /></DropdownMenuTrigger>
    <DropdownMenuPortal>
      <DropdownMenuContent class="as-table-actions-menu" align="end" :side-offset="4">
        <DropdownMenuRadioGroup :model-value="me.user.id" @update:model-value="(id) => switchTo(String(id))">
          <DropdownMenuRadioItem v-for="user in me.users" :key="user.id" :value="user.id" class="as-table-actions-menu-item">
            <span class="as-table-actions-menu-item-icon"><DropdownMenuItemIndicator class="i-as-check" /></span> {{ user.name }}, {{ user.title }}
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>
