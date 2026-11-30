import { defineConfig, externalizeDepsPlugin } from "electron-vite"
import react from "@vitejs/plugin-react"
import { fileURLToPath } from "node:url"

const root = fileURLToPath(new URL(".", import.meta.url))

export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin()],
    build: {
      rollupOptions: {
        input: { index: `${root}src/main/index.ts` },
      },
    },
  },
  preload: {
    plugins: [externalizeDepsPlugin()],
    build: {
      rollupOptions: {
        input: { index: `${root}src/preload/index.ts` },
      },
    },
  },
  renderer: {
    root: `${root}src/renderer`,
    plugins: [react()],
    build: {
      rollupOptions: {
        input: `${root}src/renderer/index.html`,
      },
    },
  },
})
