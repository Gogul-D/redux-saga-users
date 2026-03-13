import { call, delay } from 'redux-saga/effects';

/**
 * Retry a saga call with exponential backoff.
 * @param {Function} apiFn - A zero-arg function that returns a promise (wrap with () => axios.get(...))
 * @param {number} maxRetries - Max retry attempts (default 3)
 *
 * Usage:
 *   const response = yield* withRetry(() => axios.get('/api/data'), 3);
 */
export function* withRetry(apiFn, maxRetries = 3) {
  let lastError;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return yield call(apiFn);
    } catch (error) {
      lastError = error;
      if (attempt < maxRetries) {
        const backoffMs = attempt * 1000; // 1s, 2s, 3s
        console.warn(`[withRetry] Attempt ${attempt}/${maxRetries} failed. Retrying in ${backoffMs}ms...`);
        yield delay(backoffMs);
      }
    }
  }

  throw lastError;
}
