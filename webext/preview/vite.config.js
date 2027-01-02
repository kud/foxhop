import { cp } from "node:fs/promises"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { defineConfig } from "vite"

const root = fileURLToPath(new URL("..", import.meta.url))

// The shim and fixtures load at runtime (the frame injects the shim as a
// classic script, the shim fetches its fixture), so they travel as files,
// not bundle inputs.
const previewStatics = () => ({
  name: "preview-statics",
  apply: "build",
  async writeBundle() {
    for (const path of ["browser-shim.js", "fixtures"])
      await cp(
        join(root, "preview", path),
        join(root, "preview-dist", "preview", path),
        { recursive: true },
      )
  },
})

// Builds the gallery that frames the real popup and options entrypoints,
// bundled. Uses the project's own vite (via wxt), no extra dependency.
// preview/ stays out of the extension build and both zips.
export default defineConfig({
  root,
  base: "./",
  plugins: [previewStatics()],
  build: {
    outDir: "preview-dist",
    emptyOutDir: true,
    // frame.html pins the colour scheme by rewriting the stylesheets' own
    // rules, so they have to come out as written, like the extension's.
    minify: false,
    rollupOptions: {
      input: {
        gallery: join(root, "preview/index.html"),
        frame: join(root, "preview/frame.html"),
        popup: join(root, "entrypoints/popup/index.html"),
        options: join(root, "entrypoints/options/index.html"),
      },
    },
  },
})
