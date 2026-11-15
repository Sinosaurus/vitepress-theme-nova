import { defineComponent, h } from 'vue'
import type { DefaultTheme as DefaultThemeTypes, Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import { withIrisTheme } from 'vitepress-plugin-mermaid-image-preview/theme'
import type { MermaidThemeConfig } from 'vitepress-plugin-mermaid-image-preview/theme'
import NavTags from '../components/NavTags.vue'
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
}

export interface ThemeOptions {
  /** Existing theme with a Layout. Hooks and slots remain intact. */
  base?: Theme
  /** Ordinary images are opt-in so demo/business images aren't intercepted. */
  imageSelector?: string
  mermaid?: MermaidThemeConfig
}

export function createSinosaurusTheme(options: ThemeOptions = {}): Theme {
  const base = options.base ?? DefaultTheme
  if (!base.Layout) throw new Error('The base theme must provide a Layout component.')
  const taggedTheme: Theme = {
    extends: base,
    Layout: defineComponent({
      name: 'SinosaurusLayout',
      setup(_, { attrs, slots }) {
        return () => h(base.Layout!, attrs, {
          ...slots,
          'nav-bar-title-after': () => [slots['nav-bar-title-after']?.(), h(NavTags)],
        })
      },
    }),
  }
  return withIrisTheme(taggedTheme, {
    selector: options.imageSelector ?? '.iris-mermaid img, .vp-doc img[data-preview]',
    mermaid: options.mermaid,
  })
}

export { NavTags }
export default createSinosaurusTheme()
