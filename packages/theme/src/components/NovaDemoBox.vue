<script setup lang="ts">
import { computed, defineAsyncComponent, inject, onBeforeUnmount, onMounted, ref, useAttrs } from 'vue'
import { VitepressDemoBox } from 'vitepress-demo-plugin/client'
import { decodeDemoFiles, prepareDemoFiles } from '../client/demo-files'
import { NOVA_DEMO_EDITOR_KEY } from '../client/demo-editor'

defineOptions({ inheritAttrs: false })

const attrs = useAttrs()
// Upstream marks every prop as required; attrs are supplied by the generated
// Markdown template, so hand them through without re-validating the shape.
const innerAttrs = computed(() => {
  const { 'nova-entry': _entry, ...rest } = attrs
  return rest as any
})
const demoEditor = inject(NOVA_DEMO_EDITOR_KEY, {})
const editEnabled = computed(() => demoEditor.enabled !== false)
// Multi-file demos arrive through `files`. Single-file demos only carry the
// raw source in `vueCode`; pair it with the entry path Nova appended.
const prepared = computed(() => {
  const decoded = decodeDemoFiles(attrs.files, demoEditor.extraFiles)
  if (decoded) return decoded
  const entry = attrs['nova-entry'] ?? attrs.novaEntry
  const code = attrs.vueCode
  if (typeof entry !== 'string' || !entry || typeof code !== 'string' || !code) return null
  return prepareDemoFiles({ [entry]: { filename: entry, code, entry: true } }, demoEditor.extraFiles)
})

const shell = ref<HTMLElement | null>(null)
const canFullscreen = ref(false)
const fullscreen = ref(false)
const editorOpen = ref(false)
const Editor = defineAsyncComponent(() => import('./NovaDemoEditor.vue'))

function fullscreenElement(): Element | null {
  return document.fullscreenElement ?? null
}

function onFullscreenChange() {
  fullscreen.value = fullscreenElement() === shell.value
}

async function toggleFullscreen() {
  if (fullscreenElement() === shell.value) {
    await document.exitFullscreen?.().catch(() => {})
    return
  }
  try {
    await shell.value?.requestFullscreen?.()
  } catch {
    // Fullscreen can be rejected by the browser; the inline layout stays usable.
  }
}

async function openEditor() {
  // Keep fullscreen active: the editor dialog lives inside the fullscreen
  // element and returns to the enlarged demo when it closes.
  editorOpen.value = true
}

onMounted(() => {
  canFullscreen.value = typeof shell.value?.requestFullscreen === 'function'
  document.addEventListener('fullscreenchange', onFullscreenChange)
})

onBeforeUnmount(() => {
  document.removeEventListener('fullscreenchange', onFullscreenChange)
  if (fullscreenElement() === shell.value) void document.exitFullscreen?.().catch(() => {})
})
</script>

<template>
  <div ref="shell" class="nova-demo-shell">
    <div class="nova-demo-shell__toolbar">
      <button
        v-if="canFullscreen"
        type="button"
        class="nova-demo-shell__button"
        :aria-label="fullscreen ? '退出全屏' : '全屏查看'"
        :title="fullscreen ? '退出全屏' : '全屏查看'"
        @click="toggleFullscreen"
      >
        <svg v-if="!fullscreen" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
        </svg>
        <svg v-else viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" />
        </svg>
      </button>
      <button
        v-if="prepared && editEnabled"
        type="button"
        class="nova-demo-shell__button"
        aria-label="编辑源码"
        title="编辑源码"
        @click="openEditor"
      >
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" />
        </svg>
      </button>
    </div>
    <VitepressDemoBox v-bind="innerAttrs">
      <template v-for="(_, name) in $slots" #[name]="slotProps">
        <slot :name="name" v-bind="slotProps ?? {}" />
      </template>
    </VitepressDemoBox>
    <component
      :is="Editor"
      v-if="editorOpen && prepared && editEnabled"
      :files="prepared.files"
      :entry="prepared.entry"
      :fullscreen="fullscreen"
      @toggle-fullscreen="toggleFullscreen"
      @close="editorOpen = false"
    />
  </div>
</template>
