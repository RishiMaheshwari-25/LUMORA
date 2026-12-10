import { useEffect, useRef, useState } from 'react'
import { Terminal } from '@xterm/xterm'
import { FitAddon } from '@xterm/addon-fit'
import { WebLinksAddon } from '@xterm/addon-web-links'
import { io } from 'socket.io-client'
import { Eraser, Plug } from 'lucide-react'
import '@xterm/xterm/css/xterm.css'
import Button from '../ui/Button'
import { config, socketTarget } from '../../config'
import { useSandbox } from '../../hooks/useSandbox'

const STATUS = {
  connecting: ['bg-amber-400', 'Connecting'],
  connected: ['bg-emerald-400', 'Connected'],
  disconnected: ['bg-red-500', 'Disconnected'],
}

export default function TerminalPane() {
  const { state } = useSandbox()
  const hostRef = useRef(null)
  const termRef = useRef(null)
  const socketRef = useRef(null)
  const [status, setStatus] = useState('connecting')
  const [session, setSession] = useState(0)
  const id = state.id

  useEffect(() => {
    const term = new Terminal({
      cursorBlink: true,
      fontSize: 13,
      fontFamily: 'ui-monospace, "Cascadia Code", Menlo, Consolas, monospace',
      theme: { background: '#09090b', foreground: '#e4e4e7', cursor: '#a78bfa', selectionBackground: '#4c1d95' },
    })
    const fit = new FitAddon()
    term.loadAddon(fit)
    term.loadAddon(new WebLinksAddon())
    term.open(hostRef.current)
    termRef.current = term

    const doFit = () => { try { fit.fit() } catch { /* container not measurable yet */ } }
    doFit()
    const ro = new ResizeObserver(doFit)
    ro.observe(hostRef.current)

    const { url, opts } = socketTarget(id)
    const socket = io(url, { transports: config.socketTransports, reconnectionDelayMax: 5000, ...opts })
    socketRef.current = socket
    socket.on('connect', () => {
      setStatus('connected')
      socket.emit('terminal-input', '\r') // nudge the shell to print a prompt
    })
    socket.on('disconnect', () => setStatus('disconnected'))
    socket.on('connect_error', () => setStatus('disconnected'))
    socket.on('terminal-output', (data) => term.write(data))
    const sub = term.onData((d) => socket.emit('terminal-input', d))

    return () => {
      sub.dispose()
      ro.disconnect()
      socket.disconnect()
      term.dispose()
    }
  }, [id, session])

  const reconnect = () => { setStatus('connecting'); setSession((s) => s + 1) }
  const [dot, label] = STATUS[status]

  return (
    <div className="flex h-full min-h-0 flex-col bg-zinc-950">
      <div className="flex h-8 shrink-0 items-center gap-2 border-b border-zinc-800 px-3 text-xs">
        <span className="font-medium text-zinc-300">Terminal</span>
        <span className="flex items-center gap-1.5 text-zinc-500"><span className={`size-1.5 rounded-full ${dot}`} />{label}</span>
        <div className="ml-auto flex gap-1">
          <Button variant="ghost" size="sm" onClick={() => termRef.current?.clear()}><Eraser className="size-3.5" />Clear</Button>
          <Button variant="ghost" size="sm" onClick={reconnect}><Plug className="size-3.5" />Reconnect</Button>
        </div>
      </div>
      <div ref={hostRef} className="min-h-0 flex-1 overflow-hidden" />
    </div>
  )
}
