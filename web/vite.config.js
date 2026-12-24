import babel from '@rolldown/plugin-babel'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
  server: {
    // Same-origin calls in dev: the browser asks :5173/api/..., Vite forwards to FastAPI.
    // 127.0.0.1, not "localhost": on Windows, localhost can resolve to ::1 while uvicorn listens on IPv4 only.
    proxy: { "/api": "http://127.0.0.1:8000" },
  },
})