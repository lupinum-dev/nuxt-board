import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import { addTemplate } from 'nuxt/kit'
import ginko from './ginko.config.ts'

const workspacePackage = (path: string) =>
  fileURLToPath(new URL(`../packages/${path}`, import.meta.url))
const nuxtBoardModule = workspacePackage('nuxt-board/src/module.ts')
const boardCoreInternal = workspacePackage('board-core/src/internal.ts')
const boardCore = workspacePackage('board-core/src/index.ts')
const vueBoard = workspacePackage('vue-board/src/index.ts')
const vueBoardStyle = workspacePackage('vue-board/dist/index.css')
const vueBoardTheme = workspacePackage('vue-board/src/styles/theme.css')
const boardHistory = workspacePackage('board-history/src/index.ts')
const boardConnections = workspacePackage('board-connections/src/index.ts')
const boardConnectionsVue = workspacePackage('board-connections/src/vue.ts')
const boardMinimap = workspacePackage('vue-board/src/minimap.ts')

// The board theme is dark for `data-theme="dark"`. The docs layer sets that only when a reader picks a mode, so
// this repeats the same tokens for readers who follow a dark system.
function boardFollowsSystem(_: unknown, nuxt: { options: { css: string[] } }) {
  const dark = /:root\[data-theme=['"]?dark['"]?\]\s*(\{[^}]*\})/.exec(
    readFileSync(vueBoardTheme, 'utf8'),
  )
  if (!dark) throw new Error('The dark tokens of the board theme are missing.')
  const { dst } = addTemplate({
    filename: 'board-system-dark.css',
    write: true,
    getContents: () =>
      `@media (prefers-color-scheme: dark) { :root:not([data-theme]) ${dark[1]} }`,
  })
  nuxt.options.css.push(dst)
}

export default defineNuxtConfig({
  extends: ['@lupinum/ginko-docs'],
  modules: [
    '@lupinum/ginko/nuxt',
    '@nuxt/eslint',
    nuxtBoardModule,
    boardFollowsSystem,
  ],
  app: {
    head: {
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        {
          rel: 'icon',
          type: 'image/png',
          sizes: '96x96',
          href: '/favicon-96x96.png',
        },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
      ],
    },
  },
  // Global: the Markdown tags of ginko.config.ts find the demos by name.
  components: [
    { path: '~/components/demos', pathPrefix: false, global: true },
    { path: '~/components/content', pathPrefix: false },
  ],
  css: ['~/assets/css/main.css'],
  // Previews and local builds are not counted.
  runtimeConfig: {
    public: {
      plausibleScriptId:
        process.env.VERCEL_ENV === 'production' ? 'QbYVActbnoESYSo2_4S8V' : '',
    },
  },
  alias: {
    '@lupinum/vue-board/style.css': vueBoardStyle,
    '@lupinum/board-core/internal': boardCoreInternal,
    '@lupinum/board-core': boardCore,
    '@lupinum/vue-board/minimap': boardMinimap,
    '@lupinum/vue-board': vueBoard,
    '@lupinum/board-history': boardHistory,
    '@lupinum/board-connections/vue': boardConnectionsVue,
    '@lupinum/board-connections': boardConnections,
  },
  vite: {
    // The demos use Tailwind classes.
    plugins: [tailwindcss()],
    resolve: {
      alias: [
        {
          find: /^@lupinum\/board-core\/internal$/,
          replacement: boardCoreInternal,
        },
        { find: /^@lupinum\/board-core$/, replacement: boardCore },
      ],
    },
  },
  board: {
    autoImportComponents: true,
    autoImportComposables: true,
  },
  compatibilityDate: '2026-12-01',
  ginko,
})
