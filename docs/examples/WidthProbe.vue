<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

const box = ref<HTMLElement | null>(null)
const width = ref(0)
let observer: ResizeObserver | undefined

onMounted(() => {
  if (!box.value) return
  observer = new ResizeObserver(([entry]) => {
    if (entry) width.value = Math.round(entry.contentRect.width)
  })
  observer.observe(box.value)
})

onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div ref="box" class="width-probe">
    <span class="width-probe__bar" :style="{ width: `${Math.min(width, 100)}%` }" />
    <span class="width-probe__label">
      当前可用宽度：<strong data-testid="width-value">{{ width }}px</strong>
    </span>
  </div>
</template>

<style scoped>
.width-probe {
  position: relative;
  display: grid;
  place-items: center;
  min-height: 120px;
  padding: 24px;
  overflow: hidden;
  border: 1px dashed var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
  text-align: center;
}
.width-probe__bar {
  position: absolute;
  inset: 0 auto 0 0;
  background: var(--vp-c-brand-soft);
  transition: width 0.2s ease;
}
.width-probe__label {
  position: relative;
  font-variant-numeric: tabular-nums;
}
</style>
