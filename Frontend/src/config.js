const env = import.meta.env

export const config = {
  sandboxApi: env.VITE_SANDBOX_API || '/api/sandbox',
  aiApi: env.VITE_AI_API || '/api/ai',
  // 'polling' works around the router's double WebSocket upgrade handling; use 'websocket,polling' once it is fixed
  socketTransports: (env.VITE_SOCKET_TRANSPORTS || 'polling').split(','),
  socketMode: env.VITE_SOCKET_MODE || 'direct', // 'direct' | 'proxy'
}

// REST calls to a sandbox's agent go through the Vite proxy (Host header rewritten there).
export const agentBase = (id) => `/agent/${id}`

export function socketTarget(id) {
  if (config.socketMode === 'proxy') {
    return { url: window.location.origin, opts: { path: `/agent/${id}/socket.io` } }
  }
  return { url: `http://${id}.agent.localhost`, opts: {} }
}
