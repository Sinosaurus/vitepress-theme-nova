<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'
import type { NavTag, ThemeConfig } from '../client/index'

const { theme, frontmatter } = useData<ThemeConfig>()
const tags = computed<NavTag[]>(() => {
  const value = frontmatter.value.navTags ?? theme.value.navTags ?? []
  if (!Array.isArray(value)) return []
  return value.flatMap((tag: unknown): NavTag[] => {
    if (typeof tag === 'string' && tag.trim()) return [{ text: tag }]
    if (tag && typeof tag === 'object' && 'text' in tag && typeof tag.text === 'string' && tag.text.trim()) {
      const item = tag as NavTag
      return [{ text: item.text, title: typeof item.title === 'string' ? item.title : undefined,
        tone: ['brand', 'neutral', 'warning'].includes(item.tone ?? '') ? item.tone : 'brand' }]
    }
    return []
  })
})
</script>

<template>
  <span v-if="tags.length" class="st-nav-tags" aria-label="站点标签">
    <span v-for="(tag, index) in tags" :key="`${index}-${tag.text}`"
      class="st-nav-tag" :class="`st-nav-tag--${tag.tone ?? 'brand'}`"
      :title="tag.title ?? tag.text">{{ tag.text }}</span>
  </span>
</template>
