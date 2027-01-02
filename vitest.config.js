import { defineConfig } from 'vitest/config'
import viteConfig, { transformJsxInJs } from './vite.config.js'

// Reuses only the import aliases and the JSX-in-.js support. The app's other build plugins are not needed.
export default defineConfig({
  plugins: [transformJsxInJs()],
  resolve: { alias: viteConfig().resolve.alias },
  test: {
    include: ['src/**/*.test.js'],
    setupFiles: ['src/utils/__tests__/setup.js'],
    // It remembers its database, so it must be reloaded with the rest of the app in each test.
    server: { deps: { inline: ['idb-keyval'] } },
  },
})
