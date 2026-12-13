import { useState } from 'react'
import { Eraser, Plug, TerminalSquare } from 'lucide-react'
import Button from '../ui/Button'
import Panel from '../layout/Panel'
import Empty from '../layout/Empty'
import TerminalView from './TerminalView'
import { useSandbox } from '../../hooks/useSandbox'

const STATUS = {
  connecting: ['bg-amber-400', 'Connecting'],
  connected: ['bg-emerald-400', 'Connected'],
  disconnected: ['bg-red-400', 'Disconnected'],
}

export default function TerminalPanel({ onHide, className, style }) {
  const { state } = useSandbox()
  const [status, setStatus] = useState('connecting')
  const [session, setSession] = useState(0)
  const [clear, setClear] = useState(0)
  const ready = state.status === 'ready'
  const [dot, label] = STATUS[status]

  const reconnect = () => { setStatus('connecting'); setClear(0); setSession((s) => s + 1) }

  return (
    <Panel title="Terminal" icon={TerminalSquare} onHide={onHide} className={className} style={style}
      meta={ready && <span className="flex items-center gap-1.5 text-xs text-faint"><span className={`size-1.5 rounded-full ${dot}`} />{label}</span>}
      actions={ready && (
        <>
          <Button variant="ghost" size="sm" onClick={() => setClear((c) => c + 1)}><Eraser className="size-3.5" />Clear</Button>
          <Button variant="ghost" size="sm" onClick={reconnect}><Plug className="size-3.5" />Reconnect</Button>
        </>
      )}>
      {ready
        ? <TerminalView key={`${state.id}-${session}`} id={state.id} clearSignal={clear} onStatus={setStatus} />
        : <Empty icon={TerminalSquare} title="Terminal is offline">A shell into your sandbox opens here.</Empty>}
    </Panel>
  )
}
