// Reads an SSE byte stream and calls onData(text) per "data:" frame.
// Frames are separated by a blank line; payloads may themselves contain newlines.
export async function readSSE(body, onData) {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  const flush = (frame) => {
    const lines = frame.split('\n').filter((l) => l.startsWith('data:'))
    if (!lines.length) return
    const text = lines.map((l) => l.slice(5).replace(/^ /, '')).join('\n')
    if (text.trim()) onData(text)
  }

  while (true) {
    const { value, done } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    const frames = buffer.split(/\r?\n\r?\n/)
    buffer = frames.pop()
    frames.forEach(flush)
  }
  buffer += decoder.decode()
  if (buffer.trim()) flush(buffer)
}
