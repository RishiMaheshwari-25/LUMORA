export async function request(url, { method = 'GET', body, signal, timeout = 15000 } = {}) {
  const signals = [AbortSignal.timeout(timeout)]
  if (signal) signals.push(signal)
  let res
  try {
    res = await fetch(url, {
      method,
      credentials: 'include', // the APIs are protected by the auth cookie
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.any(signals),
    })
  } catch (err) {
    if (signal?.aborted) throw err
    if (err?.name === 'TimeoutError') throw new Error('Request timed out', { cause: err })
    throw new Error('Cannot reach the server. Is it running / port-forwarded?', { cause: err })
  }
  let data = null
  try { data = await res.json() } catch { /* non-JSON body */ }
  if (!res.ok) {
    const error = new Error(data?.message || `Request failed (${res.status})`)
    error.status = res.status
    throw error
  }
  return data
}
