// The Nuxt Board docs: Markdown in content/ (home.md and docs/), the frame from @lupinum/ginko-docs.
// The site reads only files; it needs no Ginko platform.
import { defineComponents, defineSite } from '@lupinum/ginko'
import {
  components,
  docsCollection,
  docsHome,
} from '@lupinum/ginko-docs/config'
import site from './site.json' with { type: 'json' }

const demo = (label: string, describe: string) =>
  ({ kind: 'block', label, describe, props: {} }) as const

// The live demos. Each tag is the component of the same name in app/components/demos/.
const demos = defineComponents({
  'basic-board-demo': demo(
    'Basic board',
    'A live board with nodes to drag, resize and select.',
  ),
  'connections-board-demo': demo(
    'Connections',
    'A live board with connected nodes and a choice of routing.',
  ),
  'document-session-lab': demo(
    'Document and session',
    'A live board that shows which changes reach the document and which stay in the session.',
  ),
  'engine-command-lab': demo(
    'Engine commands',
    'A live board that runs one command and shows its events and the changed document.',
  ),
  'event-logger': demo(
    'Event log',
    'A live board that lists the engine events of each interaction.',
  ),
  'failed-transaction-lab': demo(
    'Failed transaction',
    'A live batch that fails and leaves the document unchanged.',
  ),
  'interaction-state-viz': demo(
    'Interaction state',
    'A live board that shows the current interaction state.',
  ),
  'json-import-export-demo': demo(
    'JSON import and export',
    'A live board to export and import as JSON Canvas.',
  ),
  'mind-map-demo': demo('Mind map', 'A live mind map.'),
  'nuxt-auto-imports-demo': demo(
    'Nuxt auto-imports',
    'A live board built with auto-imported components and composables.',
  ),
  'persistence-lab': demo(
    'Persistence',
    'A live board that validates and imports JSON, also invalid JSON.',
  ),
  'read-only-toggle-demo': demo(
    'Read-only mode',
    'A live board with a switch between editable and read-only.',
  ),
  'renderer-board-demo': demo(
    'Custom renderers',
    'A live board with custom Vue components as node renderers.',
  ),
  'renderer-lab': demo(
    'Renderer switch',
    'A live board that changes the renderer of a node and keeps its record.',
  ),
  'theme-playground': demo(
    'Theme playground',
    'A live board with colour controls for the theme tokens.',
  ),
  'workflow-renderer-demo': demo(
    'Workflow',
    'A live workflow board with custom step nodes.',
  ),
})

export default defineSite({
  name: site.name,
  url: site.url,
  timeZone: 'Europe/Vienna',
  week: { firstDay: 'mo', workdays: ['mo', 'tu', 'we', 'th', 'fr'] },
  locales: ['en'],
  currency: 'EUR',
  seo: { description: site.description, color: '#00dc82' },
  agents: {
    description: 'Use this site to build node-based editors with Nuxt Board.',
  },
  linkCheck: { anchors: 'error', redirected: 'error' },
  pages: { home: '/' },
  entries: { docs: '/docs/[slug]' },
  // Addresses from before Ginko 0.20 that are not a page. A page names its own in `$redirectFrom`.
  redirects: [
    { from: '/docs', to: '/docs/why-nuxt-board' },
    {
      from: '/raw/docs/reference/connections.md',
      to: '/docs/connections-reference.md',
    },
    { from: '/raw/docs/:section/:page', to: '/docs/:page' },
    { from: '/sitemap_index.xml', to: '/sitemap.xml' },
  ],
  components: { ...components, ...demos },
  studio: { id: 'nuxt-board-docs', bricks: [] },
  bricks: { home: docsHome(), docs: docsCollection() },
})
