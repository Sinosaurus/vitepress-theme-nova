<script setup lang="ts">
import { computed, inject, onMounted, ref } from 'vue'
import { Repl, useStore, useVueImportMap } from '@vue/repl'
import CodeMirror from '@vue/repl/codemirror-editor'
// Vite fingerprints this file as an asset; the REPL iframe imports it instead of a CDN.
import vueRuntimeUrl from 'vue/dist/vue.runtime.esm-browser.prod.js?url'
import esModuleShimsUrl from 'es-module-shims/wasm?url'
import { useData } from 'vitepress'
import { mergeDemoImportMap, NOVA_DEMO_EDITOR_KEY } from '../client/demo-editor'

const props = defineProps<{
  files: Record<string, string>
  entry: string
  fullscreen?: boolean
}>()

const emit = defineEmits<{ close: []; 'toggle-fullscreen': [] }>()

const { isDark } = useData()
const dialog = ref<HTMLDialogElement | null>(null)
const ready = ref(false)
const failed = ref(false)
const demoEditor = inject(NOVA_DEMO_EDITOR_KEY, {})

const { importMap: builtinImportMap, vueVersion } = useVueImportMap({
  runtimeProd: vueRuntimeUrl,
  runtimeDev: vueRuntimeUrl,
})
const importMap = computed(() => mergeDemoImportMap(builtinImportMap.value, demoEditor.importMap))
const store = useStore({
  builtinImportMap: importMap,
  vueVersion,
  // Keep the preview iframe self-hosted rather than fetching the shim from a CDN.
  resourceLinks: ref({ esModuleShims: esModuleShimsUrl }),
})
const previewOptions = computed(() => (
  demoEditor.previewHeadHTML === undefined ? undefined : { headHTML: demoEditor.previewHeadHTML }
))

function close() {
  dialog.value?.close()
}

onMounted(async () => {
  dialog.value?.showModal()
  try {
    await store.setFiles(props.files, props.entry)
    ready.value = true
  } catch {
    failed.value = true
  }
})
</script>

<template>
  <dialog ref="dialog" class="nova-demo-editor" @close="emit('close')">
    <header class="nova-demo-editor__bar">
      <div>
        <strong>在线调试</strong>
        <span class="nova-demo-editor__hint">修改源码，右侧实时预览</span>
      </div>
      <div class="nova-demo-editor__actions">
        <button type="button" class="nova-demo-editor__button" @click="emit('toggle-fullscreen')">
          {{ fullscreen ? '退出全屏' : '全屏' }}
        </button>
        <button type="button" class="nova-demo-editor__button nova-demo-editor__close" @click="close">关闭</button>
      </div>
    </header>
    <div class="nova-demo-editor__body">
      <p v-if="failed" class="nova-demo-editor__loading">编辑器加载失败，请刷新页面重试。</p>
      <p v-else-if="!ready" class="nova-demo-editor__loading">正在加载编辑器…</p>
      <Repl
        v-else
        :store="store"
        :editor="CodeMirror"
        :theme="isDark ? 'dark' : 'light'"
        :preview-theme="true"
        :show-compile-output="false"
        :show-ssr-output="false"
        :preview-options="previewOptions"
        layout="horizontal"
      />
    </div>
  </dialog>
</template>
