import path from "path"
import fs from "fs"
import { defineConfig, transformWithOxc } from "vite"
import react from "@vitejs/plugin-react"
// import transformJsxInJs from '@vitejs/plugin-transform-jsx-in-js';

import { analyzer } from "vite-bundle-analyzer"
import { VitePWA } from "vite-plugin-pwa"
import { cspProxyPlugin } from "vite-plugin-content-security-policy"
import { getDynamicRoutes, getShortcuts } from "./getDynamicRoutes.js"
import { cloudflare } from "@cloudflare/vite-plugin"
import { contentSecurityPolicy } from "./csp.js"
import { robots } from "vite-plugin-robots"

import Sitemap from "vite-plugin-sitemap"

export const ENVIRONMENTS = ["production", "staging", "development"]

export const transformJsxInJs = () => ({
  name: "transform-jsx-in-js",
  enforce: "pre",
  async transform(code, id) {
    // The dev server adds a query, such as ?t=123, when a file changes.
    if (!/\.js(\?|$)/.test(id) || id.includes("/node_modules/")) {
      return null
    }

    return await transformWithOxc(code, id, {
      lang: "jsx",
    })
  },
})
//version meta data
const metadata = JSON.parse(fs.readFileSync("./src/metadata.json", "utf-8"))
const buildVersion = `${metadata.buildMajor}.${metadata.buildMinor}.${metadata.buildRevision}${metadata.buildTag ? "-" + metadata.buildTag : ""}`
// const isDev = process.env.NODE_ENV === 'development'

export default defineConfig(() => {
  //{ mode }
  // const isProduction = mode === 'production'
  return {
    root: "./",
    publicDir: "public",
    define: {
      __BUILD_METADATA__: JSON.stringify(metadata),
      __BUILD_VERSION__: JSON.stringify(buildVersion),
    },
    server: {
      sourcemap: false,
      host: true, // Listen on all addresses, including LAN
      csp: false, // Disable Vite‑generated CSP
      port: 5174,
    },

    // Only the app itself. Otherwise every .html file, such as the prototypes, is scanned too.
    optimizeDeps: {
      entries: ["index.html"],
      // The dependency scan does not run the plugins below, so it needs its own setting for JSX in .js files.
      rolldownOptions: { moduleTypes: { ".js": "jsx" } },
    },

    build: {
      outDir: "dist",
      // assetsDir: 'assets', // optional sub‑folder for static assets
      sourcemap: false,
    },
    plugins: [
      react(),
      robots(),
      transformJsxInJs(),
      cloudflare({ viteEnvironment: { name: "worker" } }),
      cspProxyPlugin({
        // Optional: tell which configuration to apply when running vite serve (default is used if undefined)
        developmentKey: "development",
        rules: {
          "default-src": "'self'",
          "script-src": "'self' 'unsafe-inline'",
          "style-src": "'self' 'unsafe-inline'",
          "img-src": "'self' data:",
          "font-src": "'self' data:",
          "connect-src": "'self' http://localhost/ https://app.ummi.now https://gateway.umami.is",
          "report-uri": "/csp-report",
        },
        // Optional: Use 'report' for report-only mode, 'strict' for enforcement (default)
        reportType: "report",
      }),
      contentSecurityPolicy(),
      // nodePolyfills(),
      analyzer({
        analyzerMode: "static",
        open: false,
      }),
      Sitemap({
        outDir: "dist",
        hostname: "https://app.ummi.now",
        dynamicRoutes: getDynamicRoutes(),
        changefreq: "weekly",
        priority: 0.8,
        robots: [], //isDev ? [{ userAgent: '*', allow: '/' }] : false,
      }),
      VitePWA({
        strategies: "injectManifest", //  custom push logic
        srcDir: "src",
        registerType: "autoUpdate",
        injectRegister: "script",
        filename: "sw.js",
        devOptions: {
          enabled: false,
        },
        includeAssets: [
          "error.html",
          "llms,txt",
          "favicon.ico",
          "apple-touch-icon.png",
          "masked-icon.svg",
          "icons/UmmiIcon.svg",
          "icons/UmmiIcon2.svg",
          "icons/pwa-192x192.png",
          "icons/pwa-512x512.png",
          "!icons/invert/**", // exclude
        ],

        injectManifest: {
          //  offline support and background images
          globPatterns: ["index.html", "**/*.{js,css,woff,woff2,avif,svg,png}", "images/bgs/**/*.avif"],
          globIgnores: ["**/dev/**"],
          //maximumFileSizeToCacheInBytes: 5 * 1024 * 1024, // 5 MB
        },
        manifest: {
          filename: "manifest.json",
          name: "Ummi",
          short_name: "Ummi",
          description:
            "Understanding Me Myself & I (Ummi) is a companion app providing tools and information to support addiction recovery and mental health. It provides quick access to tools and skills learnt in SMART, Cognitive Behavioural Therapy (CBT), Acceptance Commitment Therapy (ACT), Dialectical Behaviour Therapy (DBT) and others.",
          id: "/",
          scope: "/",
          start_url: "/index.html?fullscreen=true",
          launch_handler: {
            client_mode: ["navigate-existing", "focus-existing", "auto"],
          },
          capture_links: "existing_client_event",
          url_handlers: [
            {
              origin: "https://app.ummi.now",
            },
          ],
          shortcuts: getShortcuts(),
          handle_links: ["preferred", "auto"],
          background_color: "#151515",
          theme_color: "#151515",
          orientation: "portrait",
          lang: "en",
          dir: "ltr",
          display_override: ["window-controls-overlay"],
          display: "fullscreen",
          share_target: {
            action: "/s",
            method: "GET",
            enctype: "application/x-www-form-urlencoded",
            params: {
              title: "Ummi Addiction Recovery Companion",
              text: "Ummi is a companion app providing tools and information to support addiction recovery and mental health. It provides quick access to tools and skills learnt in SMART, CBT, ACT, DBT and others.",
            },
          },
          icons: [
            {
              src: "/icons/UmmiIcon2.svg",
              sizes: "any",
              type: "image/svg+xml",
            },

            {
              src: "/icons/pwa-512x512.avif",
              sizes: "512x512",
              type: "image/avif",
            },
            {
              src: "/icons/pwa-512x512.png",
              sizes: "512x512",
              type: "image/png",
            },
            {
              src: "/icons/pwa-192x192.avif",
              sizes: "192x192",
              type: "image/avif",
            },
            {
              src: "/icons/pwa-192x192.png",
              sizes: "192x192",
              type: "image/png",
            },
            {
              src: "/icons/pwa-144x144.avif",
              sizes: "144x144",
              type: "image/avif",
            },
            {
              src: "/icons/pwa-144x144.png",
              sizes: "144x144",
              type: "image/png",
            },
            {
              src: "/icons/pwa-96x96.avif",
              sizes: "96x96",
              type: "image/avif",
            },
            {
              src: "/icons/pwa-96x96.png",
              sizes: "96x96",
              type: "image/png",
            },
            {
              src: "/icons/pwa-72x72.avif",
              sizes: "72x72",
              type: "image/avif",
            },
            {
              src: "/icons/pwa-72x72.png",
              sizes: "72x72",
              type: "image/png",
            },
            {
              src: "/icons/pwa-64x64.avif",
              sizes: "64x64",
              type: "image/avif",
            },
            {
              src: "/icons/pwa-64x64.png",
              sizes: "64x64",
              type: "image/png",
            },
            {
              src: "/icons/pwa-48x48.avif",
              sizes: "48x48",
              type: "image/avif",
            },
            {
              src: "/icons/pwa-48x48.png",
              sizes: "48x48",
              type: "image/png",
            },
          ],
          categories: ["reference", "health", "lifestyle", "health & fitness", "education"],
          screenshots: [
            {
              src: "/screenshots/screenshot-1.webp",
              sizes: "412x915",
              type: "image/webp",
              label: "Welcome screen with Quick exit button and menu stack.",
            },
            {
              src: "/screenshots/screenshot-2.webp",
              sizes: "412x915",
              type: "image/webp",
              label: "Recovery tools listings.",
            },
            {
              src: "/screenshots/screenshot-2-1.webp",
              sizes: "412x915",
              type: "image/webp",
              label: "Create personal recovery toolbox.",
            },
            {
              src: "/screenshots/screenshot-3.webp",
              sizes: "412x915",
              type: "image/webp",
              label: "Recovery tools explained.",
            },
            {
              src: "/screenshots/screenshot-4.webp",
              sizes: "412x915",
              type: "image/webp",
              label: "2x Private Days Counter with custom titles.",
            },
            {
              src: "/screenshots/screenshot-5.webp",
              sizes: "412x915",
              type: "image/webp",
              label: "Complete library of recovery lingo & phrases.",
            },
            {
              src: "/screenshots/screenshot-6.webp",
              sizes: "412x915",
              type: "image/webp",
              label: "Lingo & phrases explained in understandable language.",
            },
            {
              src: "/screenshots/screenshot-7.webp",
              sizes: "412x915",
              type: "image/webp",
              label: "App wide controls for privacy and data of all features.",
            },
            {
              src: "/screenshots/screenshot-8.webp",
              sizes: "412x915",
              type: "image/webp",
              label: "Permanetly delete data at any time via settings.",
            },
            {
              src: "/screenshots/screenshot-8-1.webp",
              sizes: "412x915",
              type: "image/webp",
              label: "Quick exit button loading google.com instantly.",
            },
            {
              src: "/screenshots/screenshot-9.webp",
              sizes: "412x915",
              type: "image/webp",
              label: "Quick access menu layout.",
            },
          ],
        },
      }),
    ],

    resolve: {
      alias: {
        "@": path.resolve("./src/"),
        "@icons": path.resolve("./src/components/icons/"),
        "@buttons": path.resolve("./src/components/ui/buttons/"),
        "@ui": path.resolve("./src/components/ui/"),
        "@components": path.resolve("./src/components/"),
        "@activity": path.resolve("./src/components/activity/"),
        "@public": path.resolve("./public/"),
        "@data": path.resolve("./src/data/"),
        "@scss": path.resolve("./src/scss/"),
        "@store": path.resolve("./src/store/"),
        "@js": path.resolve("./src/js/"),
        "@utils": path.resolve("./src/utils/"),
        "@assets": path.resolve("./src/assets/"),
        "@src": path.resolve("./src/"),
        "@security": path.resolve("./src/components/security/"),
      },
    },
  }
})
export function createSpaFallback(outputDir) {
  const indexPath = path.join(outputDir, "index.html")
  const fallbackPath = path.join(outputDir, "404.html")

  try {
    if (fs.existsSync(indexPath)) {
      fs.copyFileSync(indexPath, fallbackPath)
      console.log("✅ Created 404.html fallback from index.html")
    } else {
      console.log("❌ Could not find index.html to create fallback")
    }
  } catch (error) {
    console.log("❌ Failed to create fallback:", error.message)
  }
}
