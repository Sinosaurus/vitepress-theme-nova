import { defineComponent, h } from 'vue'
import { useData } from 'vitepress'
import type { DefaultTheme as DefaultThemeTypes, Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import { withIrisTheme } from 'vitepress-plugin-mermaid-image-preview/theme'
import type { MermaidThemeConfig } from 'vitepress-plugin-mermaid-image-preview/theme'
import NavTags from '../components/NavTags.vue'
import NovaDemoBox from '../components/NovaDemoBox.vue'
import NovaDemoTabs from '../components/NovaDemoTabs.vue'
import { resolveThemeLayout } from './resolve-layout'
import { resolveFullWidth } from './full-width'
import { NOVA_DEMO_EDITOR_KEY } from './demo-editor'
import type { DemoEditorOptions } from './demo-editor'
import 'vitepress-plugin-mermaid-image-preview/style.css'
import '../styles/theme.css'

export interface NavTag {
  text: string
  tone?: 'brand' | 'neutral' | 'warning'
  title?: string
}

export interface ThemeConfig extends DefaultThemeTypes.Config {
  /** Text badges next to the site title. Page frontmatter.navTags can override. */
  navTags?: Array<string | NavTag>
  /** Make every doc page use the full-width layout. Page frontmatter.fullWidth overrides this. */
  fullWidth?: boolean
}

export interface ThemeOptions {
  /** Existing theme with an own or inherited Layout. Hooks and slots remain intact. */
  base?: Theme
  /** Ordinary images are opt-in so demo/business images aren't intercepted. */
  imageSelector?: string
  mermaid?: MermaidThemeConfig
  /** Extend the built-in live demo editor (import map, shared helper files, preview head HTML). */
  demoEditor?: DemoEditorOptions
}

export function createNovaTheme(options: ThemeOptions = {}): Theme {
  const base = options.base ?? DefaultTheme
  const Layout = resolveThemeLayout(base)
  const taggedTheme: Theme = {
    extends: base,
    enhanceApp({ app }) {
      // Markdown rewrites <vitepress-demo-box> to this wrapper, which adds the
      // fullscreen and live-editing controls on top of the upstream demo UI.
      app.component('NovaDemoBox', NovaDemoBox)
      app.component('NovaDemoTabs', NovaDemoTabs)
      app.provide(NOVA_DEMO_EDITOR_KEY, options.demoEditor ?? {})
    },
    Layout: defineComponent({
      name: 'NovaLayout',
      setup(_, { attrs, slots }) {
        const { frontmatter, theme } = useData()
        return () => {
          const fullWidth = resolveFullWidth(
            (frontmatter.value as { fullWidth?: boolean }).fullWidth,
            (theme.value as ThemeConfig).fullWidth,
          )
          // display: contents wrapper keeps VitePress' .Layout the only box while
          // letting full-width mode be driven by frontmatter on SSR too.
          return h('div', { class: ['nova-layout', fullWidth && 'nova-full'] }, h(Layout, attrs, {
            ...slots,
            'nav-bar-title-after': () => [slots['nav-bar-title-after']?.(), h(NavTags)],
          }))
        }
      },
    }),
  }
  return withIrisTheme(taggedTheme, {
    selector: options.imageSelector ?? '.iris-mermaid img, .vp-doc img[data-preview]',
    mermaid: options.mermaid,
  })
}

export { NavTags, NovaDemoTabs }
export type { DemoEditorOptions }
export default createNovaTheme()
