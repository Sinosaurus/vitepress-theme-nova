<script lang="ts">
import { reactive } from 'vue'

// Shared across all NovaDemoTabs instances on the page when `sync` is set.
const syncedTabs = reactive<Record<string, string>>({})
const STORAGE_PREFIX = 'nova-demo-tabs:'

function readStoredTab(group: string): string | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage.getItem(`${STORAGE_PREFIX}${group}`)
  } catch {
    return null
  }
}

function writeStoredTab(group: string, title: string): void {
  try {
    if (typeof window !== 'undefined') window.localStorage.setItem(`${STORAGE_PREFIX}${group}`, title)
  } catch {
    // Ignore storage errors in restricted/private browsing contexts.
  }
}
</script>

<script setup lang="ts">
import { computed, onMounted, ref, useId, watch } from 'vue'

const props = defineProps<{
  tabs: string[]
  /** Optional sync group key; switching one tab updates all groups with the same key. */
  sync?: string
}>()

const groupId = useId()
const localIndex = ref(0)

const activeIndex = computed(() => {
  if (!props.tabs.length) return 0
  if (props.sync) {
    const syncedTitle = syncedTabs[props.sync]
    if (syncedTitle) {
      const found = props.tabs.indexOf(syncedTitle)
      if (found !== -1) return found
    }
  }
  return localIndex.value < props.tabs.length ? localIndex.value : 0
})

function selectTab(index: number) {
  if (index < 0 || index >= props.tabs.length) return
  localIndex.value = index
  if (props.sync) {
    const title = props.tabs[index]!
    syncedTabs[props.sync] = title
    writeStoredTab(props.sync, title)
  }
}

function onKeydown(event: KeyboardEvent, index: number) {
  if (!props.tabs.length) return
  let next = -1
  if (event.key === 'ArrowRight') next = (index + 1) % props.tabs.length
  else if (event.key === 'ArrowLeft') next = (index - 1 + props.tabs.length) % props.tabs.length
  else if (event.key === 'Home') next = 0
  else if (event.key === 'End') next = props.tabs.length - 1
  if (next === -1) return
  event.preventDefault()
  selectTab(next)
  const target = (event.currentTarget as HTMLElement | null)?.parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]
  target?.focus()
}

onMounted(() => {
  if (!props.sync || syncedTabs[props.sync]) return
  const stored = readStoredTab(props.sync)
  if (stored) syncedTabs[props.sync] = stored
})

watch(() => props.tabs, (nextTabs) => {
  if (localIndex.value >= nextTabs.length) localIndex.value = 0
})
</script>

<template>
  <div class="nova-demo-tabs">
    <div class="nova-demo-tabs__bar" role="tablist">
      <button
        v-for="(title, index) in tabs"
        :id="`${groupId}-tab-${index}`"
        :key="`${index}-${title}`"
        type="button"
        role="tab"
        class="nova-demo-tabs__tab"
        :class="{ 'is-active': activeIndex === index }"
        :aria-selected="activeIndex === index"
        :aria-controls="`${groupId}-panel-${index}`"
        :tabindex="activeIndex === index ? 0 : -1"
        @click="selectTab(index)"
        @keydown="onKeydown($event, index)"
      >
        {{ title }}
      </button>
    </div>
    <div class="nova-demo-tabs__panels">
      <template v-for="(title, index) in tabs" :key="`${index}-${title}`">
        <div
          v-if="activeIndex === index"
          :id="`${groupId}-panel-${index}`"
          class="nova-demo-tabs__panel"
          role="tabpanel"
          :aria-labelledby="`${groupId}-tab-${index}`"
        >
          <slot :name="`tab-${index}`" />
        </div>
      </template>
    </div>
  </div>
</template>
