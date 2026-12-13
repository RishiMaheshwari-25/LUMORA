import { useEffect, useRef, useState } from 'react'
import { MessageSquare } from 'lucide-react'
import Panel from '../layout/Panel'
import Composer from './Composer'
import Message from './Message'
import { useSandbox } from '../../hooks/useSandbox'
import { SUGGESTIONS } from '../../content'

export default function ChatPanel({ layout, resize, restore, onHide, className, style }) {
  const { state, sendMessage, stopStream } = useSandbox()
  const [text, setText] = useState('')
  const scroller = useRef(null)
  const stick = useRef(true)

  useEffect(() => {
    const el = scroller.current
    if (el && stick.current) el.scrollTop = el.scrollHeight
  }, [state.messages])

  const onScroll = () => {
    const el = scroller.current
    stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60
  }

  return (
    <Panel title="Chat" icon={MessageSquare} onHide={onHide} className={className} style={style}>
      <div className="flex h-full min-h-0 flex-col">
        <div ref={scroller} onScroll={onScroll} className="min-h-0 flex-1 space-y-4 overflow-y-auto p-3.5">
          {state.messages.length === 0 ? (
            <div className="flex min-h-full flex-col justify-end gap-2">
              <p className="mb-1 text-sm text-muted">Your sandbox is ready. Start with an idea:</p>
              {SUGGESTIONS.map((s) => (
                <button key={s.label} type="button" onClick={() => sendMessage(s.prompt)}
                  className="rounded-xl border border-line px-3 py-2 text-left text-xs text-muted transition-colors hover:bg-hover hover:text-ink">
                  {s.prompt}
                </button>
              ))}
            </div>
          ) : (
            state.messages.map((m) => <Message key={m.id} msg={m} />)
          )}
        </div>
        <div className="shrink-0 px-2 pb-2">
          <Composer value={text} onChange={setText} busy={state.streaming} onStop={stopStream}
            onSubmit={(v) => { sendMessage(v); setText('') }}
            height={layout.composerH} onResize={(d) => resize('composerH', d)} onResetHeight={() => restore('composerH')}
            placeholder="Ask for a change…" />
        </div>
      </div>
    </Panel>
  )
}
