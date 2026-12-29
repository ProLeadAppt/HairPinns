/**
 * Load the saved cart, retrying once when the first attempt fails.
 * Callers keep the stored cart ID on a non-stale failure.
 */
export async function loadCartWithRetry<T>(load: () => Promise<T>): Promise<T> {
  try {
    return await load();
  } catch {
    return await load();
  }
}
