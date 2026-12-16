<script setup lang="ts">
import { sharedLabel } from './_shared-helper'
import { demoLibLabel } from '@nova-demo/lib'
</script>

<template>
  <div class="shared-helper-demo">
    <span class="shared-helper-demo__dot" aria-hidden="true" />
    <span data-testid="shared-helper-label">{{ sharedLabel }}</span>
    <span data-testid="shared-lib-label">{{ demoLibLabel }}</span>
  </div>
</template>

<style scoped>
.shared-helper-demo { display: flex; align-items: center; gap: 10px; }
.shared-helper-demo__dot {
  width: 12px; height: 12px; border-radius: 50%;
  background: var(--nova-preview-accent, #8a8f98);
}
</style>
