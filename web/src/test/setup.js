// src/test/setup.js
import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterAll, afterEach, beforeAll } from "vitest";
import { resetDb } from "./handlers.js";
import { server } from "./server.js";

beforeAll(() => server.listen({ onUnhandledRequest: "error" })); // a request with no handler is an error
afterEach(() => {
    cleanup();              // remove the rendered page
    server.resetHandlers(); // forget per-test server.use(...) overrides
    resetDb();              // restore the fake data
    localStorage.clear();   // forget saved preferences
});
afterAll(() => server.close());