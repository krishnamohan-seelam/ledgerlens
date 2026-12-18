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
