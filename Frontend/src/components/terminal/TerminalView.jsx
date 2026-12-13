import { useEffect, useRef } from 'react'
import { Terminal } from '@xterm/xterm'
import { FitAddon } from '@xterm/addon-fit'
import { WebLinksAddon } from '@xterm/addon-web-links'
import { io } from 'socket.io-client'
import '@xterm/xterm/css/xterm.css'
import { config, socketTarget } from '../../config'

const token = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim()

export default function TerminalView({ id, clearSignal, onStatus }) {
  const hostRef = useRef(null)
  const termRef = useRef(null)

  useEffect(() => {
    const term = new Terminal({
      cursorBlink: true,
      fontSize: 13,
      fontFamily: token('--font-mono'),
      theme: { background: token('--color-surface'), foreground: token('--color-ink'), cursor: token('--color-accent'), selectionBackground: token('--color-hover') },
    })
    const fit = new FitAddon()
    term.loadAddon(fit)
    term.loadAddon(new WebLinksAddon())
    term.open(hostRef.current)
    termRef.current = term

    const doFit = () => {
      if (!hostRef.current?.offsetHeight) return // panel is hidden
      try { fit.fit() } catch { /* not measurable yet */ }
    }
    doFit()
    const ro = new ResizeObserver(doFit)
    ro.observe(hostRef.current)

    const { url, opts } = socketTarget(id)
    const socket = io(url, { transports: config.socketTransports, reconnectionDelayMax: 5000, ...opts })
    socket.on('connect', () => {
      onStatus('connected')
      socket.emit('terminal-input', '\r') // nudge the shell to print a prompt
    })
    socket.on('disconnect', () => onStatus('disconnected'))
    socket.on('connect_error', () => onStatus('disconnected'))
    socket.on('terminal-output', (data) => term.write(data))
    const sub = term.onData((d) => socket.emit('terminal-input', d))

    return () => {
      sub.dispose()
      ro.disconnect()
      socket.off()
      socket.disconnect()
      term.dispose()
    }
  }, [id, onStatus])

  useEffect(() => { if (clearSignal) termRef.current?.clear() }, [clearSignal])

  return <div ref={hostRef} className="h-full min-h-0 overflow-hidden" />
}
