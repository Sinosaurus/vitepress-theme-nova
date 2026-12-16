import { realpathSync, statSync } from 'node:fs'
import path from 'node:path'
import type MarkdownIt from 'markdown-it'
import { vitepressDemoPlugin } from 'vitepress-demo-plugin/markdown'
import { mermaidPreview } from 'vitepress-plugin-mermaid-image-preview'

export interface ThemeMarkdownOptions {
  /** Absolute directory containing trusted Vue demos and their displayed sources. */
  demoRoot: string
  /** Opt in to native SVG labels for Mermaid 11.17.2 / preview 0.1.2 XML compatibility.
   * Overrides per-diagram htmlLabels settings; may change text layout. Default: false.
   */
  mermaidNativeLabels?: boolean
}

function fail(message: string): never {
  throw new Error(`[nova demo] ${message}`)
}

function inside(root: string, file: string): boolean {
  const relative = path.relative(root, file)
  return relative !== '' && !relative.startsWith(`..${path.sep}`) && relative !== '..' && !path.isAbsolute(relative)
}

/**
 * Strict, intentionally small adapter for vitepress-demo-plugin 1.8.0.
 * Each HTML token must contain only one self-closing <demo ... />.
 * Allowed attrs: vue, vueFiles, title, description (double-quoted, no bindings).
 * vueFiles is an array of single-quoted relative filenames, not an expression.
 * Paths use ASCII letters, numbers, _, -, . and /; no .. segments or symlink escapes.
 * Vue entrypoints and Vue/TS/JS/CSS/JSON source files are supported.
 * This guards the plugin's file reads, not arbitrary trusted Vue/Markdown code.
 */
export function themeMarkdown(md: MarkdownIt, options: ThemeMarkdownOptions): void {
  if (!path.isAbsolute(options.demoRoot)) fail('demoRoot must be absolute')
  const root = realpathSync(options.demoRoot)
  if (!statSync(root).isDirectory() || /['"\r\n]/.test(root)) fail('Invalid demoRoot')
  const original = { html_inline: md.renderer.rules.html_inline!, html_block: md.renderer.rules.html_block! }
  vitepressDemoPlugin(md, { demoDir: root, tab: { order: 'vue', select: 'vue' } })

  const validateFile = (value: string, entry = false): string => {
    if (!/^[A-Za-z0-9_./-]+$/.test(value) || path.isAbsolute(value) || value.split('/').includes('..')) {
      fail(`Invalid demo path: ${value}`)
    }
    if (!(entry ? /\.vue$/ : /\.(vue|ts|js|css|json)$/).test(value)) fail(`Unsupported demo source: ${value}`)
    const resolved = path.resolve(root, value)
    if (!inside(root, resolved)) fail(`Demo path must stay inside demoRoot: ${value}`)
    let real: string
    try { real = realpathSync(resolved) } catch { return fail(`Missing demo source: ${value}`) }
    if (!inside(root, real) || !statSync(real).isFile()) fail(`Demo source escapes demoRoot or is not a file: ${value}`)
    return resolved
  }

  for (const kind of ['html_inline', 'html_block'] as const) {
    const renderDemo = md.renderer.rules[kind]!
    md.renderer.rules[kind] = (tokens, index, rendererOptions, env, renderer) => {
      const token = tokens[index]!
      const content = token.content.replace(/<!--[\s\S]*?-->/g, '')
      // This matches the opening prefix used by upstream. Never pass an unchecked
      // token to its greedy HTML regexes, even inside another tag or an attribute.
      if (!/<demo\s/.test(content)) return original[kind](tokens, index, rendererOptions, env, renderer)
      const match = /^\s*<demo\s+([\s\S]*?)\/>\s*$/.exec(content)
      if (!match) fail('Use a standalone, empty <demo ... /> tag')
      const attrs = new Map<string, string>()
      let rest = match[1]!
      while (rest.trim()) {
        const attr = /^\s*([A-Za-z]+)="([^"<>\r\n]*)"(?:\s+|$)/.exec(rest)
        if (!attr) fail('Demo attributes must be literal double-quoted values')
        const [, key, value] = attr as unknown as [string, string, string]
        if (!['vue', 'vueFiles', 'title', 'description'].includes(key) || attrs.has(key)) fail(`Unsupported or duplicate demo attribute: ${key}`)
        attrs.set(key, value)
        rest = rest.slice(attr[0].length)
      }
      const entry = attrs.get('vue')
      if (!entry) fail('A Vue demo requires vue="relative/Example.vue"')
      const files = [validateFile(entry, true)]
      const multi = attrs.get('vueFiles')
      if (multi !== undefined) {
        // A restricted data grammar, never JavaScript evaluation. Single quotes
        // match upstream's documented serialization without allowing substitutions.
        if (!/^\[\s*(?:'[A-Za-z0-9_./-]+'\s*(?:,\s*'[A-Za-z0-9_./-]+'\s*)*)?\]$/.test(multi)) fail('vueFiles must be an array of single-quoted relative paths')
        const sources: string[] = JSON.parse(multi.replace(/'/g, '"'))
        files.push(...sources.map(source => validateFile(source)))
      }
      for (const name of ['title', 'description']) {
        const value = attrs.get(name)
        if (value !== undefined && /[&'=]/.test(value)) fail(`${name} must be plain text without &, apostrophes or =`)
      }
      // VitePress alpha.19 consumes env.includes to addWatchFile(), clear its
      // Markdown cache, and include the page in HMR updates. Both embedded source
      // strings and Vue components then refresh, including helper-only changes.
      env.includes ??= []
      for (const file of files) {
        for (const watched of [file, realpathSync(file)]) {
          if (!env.includes.includes(watched)) env.includes.push(watched)
        }
      }
      token.content = `<demo ${Array.from(attrs, ([key, value]) => `${key}="${value}"`).join(' ')} />`
      const rendered = renderDemo(tokens, index, rendererOptions, env, renderer)
      // Route the box through Nova's wrapper (registered in the client entry)
      // so it can add fullscreen and live-editing controls around upstream's UI.
      return rendered
        .replace('<vitepress-demo-box', `<NovaDemoBox nova-entry="${entry}"`)
        .replaceAll('</vitepress-demo-box>', '</NovaDemoBox>')
    }
  }
  // Install last, preserving the previously installed syntax-highlighting fence.
  mermaidPreview(md)
  const renderFence = md.renderer.rules.fence!
  const warnedHtmlBreaks = new Set<string>()
  md.renderer.rules.fence = (tokens, index, rendererOptions, env, renderer) => {
    const token = tokens[index]!
    if (token.info.trim().split(/\s+/)[0] !== 'mermaid') {
      return renderFence(tokens, index, rendererOptions, env, renderer)
    }
    // HTML labels keep their formatting but emit an unclosed <br>, which the
    // preview plugin's strict XML parse rejects at runtime. Warn at build time
    // instead of letting consumers debug "Mermaid 返回的 SVG 无效" in the browser.
    if (!options.mermaidNativeLabels && /<br\s*\/?>/i.test(token.content)) {
      if (!warnedHtmlBreaks.has(token.content)) {
        warnedHtmlBreaks.add(token.content)
        console.warn(
          '[vitepress-theme-nova] 该 Mermaid 图表使用了 <br/>，但未开启 mermaidNativeLabels。' +
            '默认的 HTML 标签会输出未闭合的 <br>，导致图表渲染失败（Mermaid 返回的 SVG 无效）。' +
            '请为 themeMarkdown 传入 { mermaidNativeLabels: true }。',
        )
      }
    }
    if (options.mermaidNativeLabels) {
      // Mermaid extracts directives before parsing the diagram. Append, rather
      // than prepend, so YAML frontmatter stays at the start. This final fixed
      // directive overrides only label mode, not securityLevel or other config.
      // Restore the token so repeated renders never accumulate directives.
      const source = token.content
      token.content = `${source}\n%%{init: {"htmlLabels": false, "flowchart": {"htmlLabels": false}}}%%\n`
      try {
        return renderFence(tokens, index, rendererOptions, env, renderer)
      } finally {
        token.content = source
      }
    }
    return renderFence(tokens, index, rendererOptions, env, renderer)
  }
}

/** Merge this fragment with Vite's mergeConfig; do not overwrite consumer ssr options. */
export function themeViteConfig() {
  return {
    // Discover Mermaid before the first dynamic import to avoid optimizer reload races.
    optimizeDeps: { include: ['mermaid'] },
    ssr: {
      noExternal: ['vitepress-theme-nova', 'vitepress-demo-plugin', 'vitepress-plugin-mermaid-image-preview'],
    },
  }
}
