import { listFiles } from '../api/agentApi'

const sleep = (ms, signal) =>
  new Promise((resolve, reject) => {
    const t = setTimeout(resolve, ms)
    signal?.addEventListener('abort', () => { clearTimeout(t); reject(signal.reason) }, { once: true })
  })

// Polls the sandbox agent until /list-files answers. Returns the file list.
export async function waitForReady(id, { signal, maxMs = 120000, onTick } = {}) {
  const start = Date.now()
  let delay = 1500
  let attempt = 0
  while (true) {
    signal?.throwIfAborted()
    try {
      return await listFiles(id, { signal, timeout: 5000 })
    } catch (err) {
      if (signal?.aborted) throw err
      if (Date.now() - start > maxMs) throw new Error('Sandbox did not become ready in time. You can retry.', { cause: err })
      onTick?.(++attempt)
      await sleep(delay, signal)
      delay = Math.min(delay * 1.3, 4000)
    }
  }
}
