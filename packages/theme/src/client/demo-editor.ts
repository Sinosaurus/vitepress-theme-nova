import type { InjectionKey } from 'vue'

export interface DemoEditorOptions {
  /** 是否显示「编辑源码」按钮，默认 true。 */
  enabled?: boolean
  /**
   * 追加到 @vue/repl 预览 importMap 的条目；同名键覆盖内置条目。
   * 传入函数时会在浏览器端调用，便于用 window.location.origin / withBase 拼地址。
   */
  importMap?: Record<string, string> | (() => Record<string, string>)
  /**
   * 所有示例共享的源码文件，如 { '_theme-helper.ts': rawCode }。
   * 只有被示例（或其导入链）引用到的文件才会进入编辑器虚拟文件系统。
   */
  extraFiles?: Record<string, string>
  /** 注入到预览 iframe <head> 的 HTML，可用于注入主题 CSS 变量。 */
  previewHeadHTML?: string
}

/** 由 createNovaTheme 提供，NovaDemoBox / NovaDemoEditor 通过 inject 读取。 */
export const NOVA_DEMO_EDITOR_KEY: InjectionKey<DemoEditorOptions> = Symbol('nova-demo-editor')

export interface DemoImportMap {
  imports?: Record<string, string | undefined>
  scopes?: Record<string, Record<string, string>>
}

/** 把使用方追加的 importMap 合并到内置 importMap 之上。 */
export function mergeDemoImportMap(base: DemoImportMap, extra: DemoEditorOptions['importMap']): DemoImportMap {
  if (!extra) return base
  let entries: Record<string, string>
  try {
    entries = typeof extra === 'function' ? extra() : extra
  } catch (error) {
    console.warn('[vitepress-theme-nova] demoEditor.importMap 回调执行失败，将只使用内置 importMap。', error)
    return base
  }
  if (!entries || typeof entries !== 'object') return base
  if (Object.keys(entries).length === 0) return base
  return { ...base, imports: { ...(base.imports ?? {}), ...entries } }
}
