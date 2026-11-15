<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
const width = ref<number | null>(null)
function update() { width.value = window.innerWidth }
onMounted(() => { update(); window.addEventListener('resize', update) })
onUnmounted(() => window.removeEventListener('resize', update))
</script>

<template>
  <p class="browser-demo">浏览器视口：<strong>{{ width === null ? '等待客户端挂载' : `${width}px` }}</strong></p>
</template>

<style scoped>
.browser-demo { padding: 12px; color: var(--vp-c-text-2); }
strong { color: var(--vp-c-brand-1); }
</style>
