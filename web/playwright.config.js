// playwright.config.js  (in web/)
import { defineConfig } from "@playwright/test";

export default defineConfig({
    testDir: "e2e",
    timeout: 60_000,
    use: { baseURL: "http://localhost:5173", trace: "retain-on-failure" },
    webServer: [
        {
            command: "uv run uvicorn main:app --port 8000",
            cwd: "../api",
            url: "http://127.0.0.1:8000/api/v1/transactions",
            reuseExistingServer: true,
        },
        { command: "npm run dev", url: "http://localhost:5173", reuseExistingServer: true },
    ],
});