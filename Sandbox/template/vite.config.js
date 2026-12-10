import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  erver: {
   hmr: { clientPort: 80, protocol: 'ws' },  // tell the browser to connect HMR on port 80 (ingress)
   watch: {                                   // must live inside `server`, not root
     usePolling: true,
     interval: 300,
    ignored: ['node_modules']
  }
  },
})
// server: {
// +   hmr: { clientPort: 80, protocol: 'ws' },  // tell the browser to connect HMR on port 80 (ingress)
// +   watch: {                                   // must live inside `server`, not root
// +     usePolling: true,
// +     interval: 300,
// +     ignored: ['node_modules']
// +   }
//   }
