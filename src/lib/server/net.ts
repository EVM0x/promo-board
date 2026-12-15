/** fetch, but a network failure becomes a message a person can act on. Aborts pass through. */
export async function fetchOrExplain(service: string, url: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch (err) {
    if (init.signal?.aborted) throw err;
    throw new Error(`Couldn't reach ${service}. Check the connection and try again.`);
  }
}
