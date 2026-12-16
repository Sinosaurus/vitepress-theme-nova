import { withBase } from 'vitepress'
import { createNovaTheme } from 'vitepress-theme-nova'
// Raw source keeps the shared helper in the live editor in sync with the file.
import sharedHelper from '../../examples/_shared-helper.ts?raw'

export default createNovaTheme({
  demoEditor: {
    importMap: () => ({
      '@nova-demo/lib': `${window.location.origin}${withBase('/repl-libs/demo-lib.js')}`,
    }),
    extraFiles: { '_shared-helper.ts': sharedHelper },
    previewHeadHTML: '<style>:root { --nova-preview-accent: rgb(24, 127, 100); }</style>',
  },
})
