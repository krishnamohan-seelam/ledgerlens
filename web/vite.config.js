import babel from '@rolldown/plugin-babel'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
  resolve: {
    // import "@/shared/ui" instead of "../../../shared/ui". Keep in sync with jsconfig.json "paths".
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    // Same-origin calls in dev: the browser asks :5173/api/..., Vite forwards to FastAPI.
    // 127.0.0.1, not "localhost": on Windows, localhost can resolve to ::1 while uvicorn listens on IPv4 only.
    proxy: {
      "/api": "http://127.0.0.1:8000",
      "/auth": { target: "http://127.0.0.1:8000" },
    },

  },
  build: {
    // Maps minified code back to src/ in DevTools and error trackers. They are public: never put secrets in src.
    sourcemap: true,
  },
  test: {
    environment: "jsdom",                  // give tests a pretend browser
    setupFiles: ["./src/test/setup.js"],   // runs before each test file
    include: ["src/**/*.test.{js,jsx}"],   // keeps Vitest away from Playwright's e2e/ files
    css: false,                            // styles are not needed
  },
})