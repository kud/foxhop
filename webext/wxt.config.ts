import { fileURLToPath } from "node:url"
import { defineConfig } from "wxt"

export default defineConfig({
  manifestVersion: 2,
  // Every entrypoint imports what it uses. Auto-imports would also rewrite the
  // bare `browser` global every entrypoint here calls directly.
  imports: false,
  manifest: {
    name: "Fox Hop",
    description:
      "Focus a specific Firefox tab on command — driven by the foxhop CLI and Raycast.",
    browser_specific_settings: {
      gecko: {
        id: "foxhop@kud.io",
        strict_min_version: "142.0",
        data_collection_permissions: {
          required: ["none"],
        },
      },
    },
    permissions: [
      "tabs",
      "nativeMessaging",
      "storage",
      "scripting",
      "contextualIdentities",
      "cookies",
    ],
    optional_permissions: ["<all_urls>"],
    // Merged under the popup entrypoint's browser_action, which only supplies
    // default_popup.
    browser_action: {
      default_title: "Fox Hop",
      default_icon: "icons/icon-mono.svg",
      theme_icons: [
        {
          light: "icons/icon-mono-dark.svg",
          dark: "icons/icon-mono.svg",
          size: 16,
        },
        {
          light: "icons/icon-mono-dark.svg",
          dark: "icons/icon-mono.svg",
          size: 32,
        },
      ],
    },
    icons: {
      48: "icons/foxhop-48.png",
      96: "icons/foxhop-96.png",
      128: "icons/foxhop-128.png",
    },
  },
  webExt: {
    binaries: { firefox: "nightly" },
  },
  vite: () => ({
    build: {
      // utils/page.js is serialised into web pages by scripting.executeScript,
      // so its functions must stay self-contained: an unminified bundle ships
      // them, and the stylesheets, as written.
      minify: false,
      // Unminified output names each module in a comment, by absolute path for
      // the background: off, or the package would differ between checkouts.
      rolldownOptions: { experimental: { attachDebugInfo: "none" } },
      // Every supported Firefox preloads modules natively.
      modulePreload: { polyfill: false },
    },
  }),
  zip: {
    // The lockfile lives at the monorepo root, so the sources archive starts
    // there: without it a rebuild could not reproduce the package.
    sourcesRoot: fileURLToPath(new URL("..", import.meta.url)),
    includeSources: [
      "package.json",
      "package-lock.json",
      "README.md",
      "LICENSE",
      // npm needs the other workspace's manifest to install from the lockfile.
      "cli/package.json",
      "webext/**",
    ],
    excludeSources: [
      "webext/amo/**",
      "webext/preview/**",
      "webext/preview-dist/**",
      "webext/web-ext-artifacts/**",
      "webext/publish.sh",
    ],
  },
})
