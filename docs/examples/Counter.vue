<script setup lang="ts">
import { ref } from 'vue'
import { nextCount } from './helpers'
const count = ref(0)
</script>

<template>
  <section class="counter-demo" aria-label="计数器组件演示">
    <div>
      <p class="eyebrow">INTERACTIVE COMPONENT</p>
      <h3>每一次点击，都看得见。</h3>
      <p class="hint">点击按钮，或展开下方源码查看实现。</p>
    </div>
    <div class="controls">
      <output aria-live="polite" data-testid="counter-value">{{ count }}</output>
      <button type="button" @click="count = nextCount(count)">增加计数</button>
      <button type="button" class="reset" @click="count = 0">重置</button>
    </div>
  </section>
</template>

<style scoped>
.counter-demo { padding: 12px 8px; display: flex; align-items: center; justify-content: space-between; gap: 28px; flex-wrap: wrap; }
.eyebrow { color: var(--vp-c-brand-1); font-size: 10px; font-weight: 650; letter-spacing: .13em; }
h3 { margin: 12px 0 8px; font-size: 19px; }
.hint { color: var(--vp-c-text-2); font-size: 13px; }
.controls { display: flex; align-items: center; gap: 12px; }
output { min-width: 36px; font: 600 30px var(--vp-font-family-mono); text-align: center; }
button { border-radius: 7px; padding: 9px 14px; color: var(--vp-c-bg); background: var(--vp-c-brand-1); font-size: 13px; cursor: pointer; }
button:focus-visible { outline: 3px solid var(--vp-c-brand-2); outline-offset: 3px; }
.reset { color: var(--vp-c-text-2); background: var(--vp-c-bg-soft); border: 1px solid var(--vp-c-divider); }
</style>
