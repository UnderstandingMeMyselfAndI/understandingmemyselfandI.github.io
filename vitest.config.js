import { defineConfig } from 'vitest/config'
import viteConfig from './vite.config.js'

// Reuses only the import aliases. The app's build plugins are not needed to run tests.
export default defineConfig({
  resolve: { alias: viteConfig().resolve.alias },
  test: {
    include: ['src/**/*.test.js'],
    setupFiles: ['src/utils/__tests__/setup.js'],
    // It remembers its database, so it must be reloaded with the rest of the app in each test.
    server: { deps: { inline: ['idb-keyval'] } },
  },
})
