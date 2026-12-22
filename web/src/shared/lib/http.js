import { z } from "zod";

/**
 * Calls a function with retry logic, with exponential backoff.
 * @template T
 * @param {()=>Promise<T>} fn The function to call, which should return a Promise.
 * @param {Object} [options]
 * @param {number} [options.attempts=3] Maximum number of attempts.
 * @param {number} [options.backoffMS=300] Initial delay in milliseconds before the first retry.
 * @returns {Promise<T>} The result of the function.
 */
export async function retry(fn, { attempts = 3, backoffMS = 300 } = {}) {
    let lastError;
    for (let i = 0; i < attempts; i++) {
        try {
            return await fn();
        }
        catch (err) {
            lastError = err;
            await new Promise(resolve => setTimeout(resolve, backoffMS * 2 ** i));
        }
    }
    throw lastError;
}

/**
 * Fetches a URL and returns the parsed JSON body.
 * The result is not validated, so treat it as untrusted.
 * @param {string} url
 * @returns {Promise<unknown>}
 */
export async function getJson(url) {
    return retry(async () => {
        const res = await fetch(url);
        if (!res.ok) {
            throw new Error(`GET ${url} failed: ${res.status} ${res.statusText}`);
        }
        return res.json();
    });
}

/**
 * Fetches JSON and validates it against a Zod schema.
 * @template T
 * @param {string} url
 * @param {import("zod").ZodType<T>} schema
 * @returns {Promise<T>}
 */
export async function getParsed(url, schema) {
    const data = await getJson(url);
    try {
        return schema.parse(data);
    }
    catch (err) {
        if (err instanceof z.ZodError) {
            console.error(`Bad response from ${url}:`);
            for (const issue of err.issues) {
                console.error(`  ${issue.path.join(".") || "(root)"}: ${issue.message}`);
            }
        }
        throw err;
    }
}

/**
 * Sends a JSON request (POST/PATCH/...) and returns the parsed JSON body.
 * No automatic retry: writes are not safe to repeat blindly.
 * @param {string} url
 * @param {"POST" | "PATCH" | "PUT" | "DELETE"} method
 * @param {unknown} [body]
 * @returns {Promise<unknown>}
 */
export async function sendJson(url, method, body) {
    const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (!res.ok) {
        throw new Error(`${method} ${url} failed: ${res.status} ${res.statusText}`)
    }
    return res.json();
}