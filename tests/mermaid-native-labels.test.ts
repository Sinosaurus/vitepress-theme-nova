import { mkdtempSync, rmSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import MarkdownIt from 'markdown-it'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { themeMarkdown } from '../packages/theme/src/node/index'

let root: string
beforeEach(() => { root = mkdtempSync(path.join(os.tmpdir(), 'nova-mermaid-')) })
afterEach(() => rmSync(root, { recursive: true, force: true }))
const directive = '%%{init: {"htmlLabels": false, "flowchart": {"htmlLabels": false}}}%%'
function setup(enabled?: boolean) {
  const md = new MarkdownIt()
  themeMarkdown(md, enabled === undefined ? { demoRoot: root } : { demoRoot: root, mermaidNativeLabels: enabled })
  return md
}
function graph(html: string) {
  return decodeURIComponent(html.match(/graph="([^"]*)"/)![1]!)
}

describe('opt-in native Mermaid labels', () => {
  it.each([undefined, false])('leaves omitted/disabled (%s) graphs byte-for-byte unchanged', enabled => {
    const source = 'flowchart LR\nA["多行<br/>节点"] --> B\n'
    expect(graph(setup(enabled).render('```mermaid\n' + source + '```'))).toBe(source)
  })

  it.each([undefined, false])('warns once at build time when <br/> is used without native labels (%s)', enabled => {
    const spy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    try {
      const md = setup(enabled)
      const fence = '```mermaid\nflowchart LR\nA["多行<br/>节点"] --> B\n```'
      md.render(fence)
      // The same diagram rendered twice must not repeat the warning.
      md.render(fence)
      expect(spy).toHaveBeenCalledTimes(1)
      expect(String(spy.mock.calls[0]![0])).toContain('mermaidNativeLabels')
    } finally {
      spy.mockRestore()
    }
  })

  it('does not warn when native labels are enabled or no <br/> is present', () => {
    const spy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    try {
      setup(true).render('```mermaid\nflowchart LR\nA["多行<br/>节点"] --> B\n```')
      setup().render('```mermaid\nflowchart LR\nA --> B\n```')
      expect(spy).not.toHaveBeenCalled()
    } finally {
      spy.mockRestore()
    }
  })
  it.each(['mermaid', 'mermaid title="流程"'])('supports %s and preserves Unicode source', info => {
    const source = 'flowchart LR\nA["多行<br/>节点"] --> B\n'
    expect(graph(setup(true).render('```' + info + '\n' + source + '```'))).toBe(source + '\n' + directive + '\n')
  })
  it('keeps YAML frontmatter first and appends after existing configuration', () => {
    const source = '---\ntitle: 中文标题\nconfig:\n  theme: forest\n  htmlLabels: true\n---\n%%{init: {"htmlLabels": true}}%%\nflowchart LR\nA --> B\n'
    expect(graph(setup(true).render('```mermaid\n' + source + '```'))).toBe(source + '\n' + directive + '\n')
  })
  it('does not mutate parsed tokens or accumulate directives across renders', () => {
    const md = setup(true)
    const tokens = md.parse('```mermaid\nflowchart LR; A --> B\n```', {})
    const original = tokens[0]!.content
    const first = md.renderer.render(tokens, md.options, {})
    expect(md.renderer.render(tokens, md.options, {})).toBe(first)
    expect(tokens[0]!.content).toBe(original)
    expect(graph(first).split(directive)).toHaveLength(2)
  })
  it('does not change the previous non-Mermaid fence renderer', () => {
    const md = new MarkdownIt()
    md.renderer.rules.fence = tokens => tokens[0]!.content
    themeMarkdown(md, { demoRoot: root, mermaidNativeLabels: true })
    expect(md.render('```ts\nconst htmlLabels = true\n```')).toBe('const htmlLabels = true\n')
  })
  it('uses a fixed label-only directive without disabling strict security', () => {
    const result = graph(setup(true).render('```mermaid\nsequenceDiagram\nAlice->>Bob: hello\n```'))
    expect(result).toContain(directive)
    expect(result).not.toContain('securityLevel')
    expect(result).not.toContain('loose')
  })
})
