import { config } from '../config'
import { readSSE } from '../lib/sse'

// POSTs the prompt and calls onData(text) for every SSE "data:" frame.
export async function streamChat({ message, projectId, signal, onData }) {
  let res
  try {
    res = await fetch(`${config.aiApi}/invoke`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
      body: JSON.stringify({ message, projectId }),
      signal,
    })
  } catch (err) {
    if (signal?.aborted) throw err
    throw new Error('Cannot reach the AI service. Is it running / port-forwarded?', { cause: err })
  }
  if (!res.ok || !res.body) throw new Error(`AI request failed (${res.status})`)
  await readSSE(res.body, onData)
}
