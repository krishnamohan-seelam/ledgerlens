// playwright.config.js  (in web/)
import { defineConfig } from "@playwright/test";

export default defineConfig({
    testDir: "e2e",
    timeout: 60_000,
    use: { baseURL: "http://localhost:5173", trace: "retain-on-failure" },
    projects: [
        { name: "setup", testMatch: /auth\.setup\.js/ },
        { name: "app", dependencies: ["setup"], use: { storageState: "e2e/.auth/analyst.json" } },
    ],
    webServer: [
        {
            command: "uv run --env-file .env uvicorn main:app --port 8000",
            cwd: "../api",
            url: "http://127.0.0.1:8000/openapi.json", // public: the API routes answer 401
            reuseExistingServer: true,
        },
        { command: "npm run dev", url: "http://localhost:5173", reuseExistingServer: true },
    ],
});