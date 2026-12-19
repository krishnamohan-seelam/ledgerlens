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
