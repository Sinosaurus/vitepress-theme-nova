<script>
export default {
  data() {
    return { count: 0 }
  },
  computed: {
    doubled() {
      return this.count * 2
    },
  },
  methods: {
    increment() {
      this.count += 1
    },
  },
}
</script>

<template>
  <section class="tabs-demo" aria-label="选项式 API 计数器演示">
    <div>
      <p class="eyebrow">OPTIONS API</p>
      <h3>用 data 与 methods 组织逻辑</h3>
      <p class="hint">同一个计数场景，换一种写法实现。</p>
    </div>
    <div class="controls">
      <output data-testid="tabs-options-value" aria-live="polite">{{ count }}</output>
      <span class="doubled">× 2 = {{ doubled }}</span>
      <button type="button" @click="increment">选项式 +1</button>
    </div>
  </section>
</template>

<style scoped>
.tabs-demo { padding: 12px 8px; display: flex; align-items: center; justify-content: space-between; gap: 28px; flex-wrap: wrap; }
.eyebrow { color: var(--vp-c-brand-1); font-size: 10px; font-weight: 650; letter-spacing: .13em; }
h3 { margin: 12px 0 8px; font-size: 19px; }
.hint { color: var(--vp-c-text-2); font-size: 13px; }
.controls { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
output { min-width: 36px; font: 600 30px var(--vp-font-family-mono); text-align: center; }
.doubled { color: var(--vp-c-text-2); font: 500 13px var(--vp-font-family-mono); }
button { border-radius: 7px; padding: 9px 14px; color: var(--vp-c-bg); background: var(--vp-c-brand-1); font-size: 13px; cursor: pointer; }
button:focus-visible { outline: 3px solid var(--vp-c-brand-2); outline-offset: 3px; }
</style>
