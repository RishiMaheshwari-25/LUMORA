import { useEffect, useRef } from 'react'
import { Sparkles } from 'lucide-react'
import Message from './Message'
import PromptInput from './PromptInput'
import { useSandbox } from '../../hooks/useSandbox'

const SUGGESTIONS = [
  'Build a modern landing page for a coffee shop',
  'Create a todo app with a dark theme',
  'Make a portfolio page with a hero and projects grid',
]

export default function ChatPanel() {
  const { state, sendMessage } = useSandbox()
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
    <div className="flex h-full min-h-0 flex-col bg-zinc-950">
      <div ref={scroller} onScroll={onScroll} className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
        {state.messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <Sparkles className="mb-3 size-8 text-violet-400" />
            <h3 className="font-medium">What do you want to build?</h3>
            <p className="mt-1 text-sm text-zinc-500">The AI edits the code inside your sandbox.</p>
            <div className="mt-5 flex w-full max-w-xs flex-col gap-2">
              {SUGGESTIONS.map((s) => (
                <button key={s} onClick={() => sendMessage(s)} className="rounded-lg border border-zinc-800 px-3 py-2 text-left text-xs text-zinc-300 hover:border-violet-500 hover:bg-zinc-900">{s}</button>
              ))}
            </div>
          </div>
        ) : (
          state.messages.map((m) => <Message key={m.id} msg={m} />)
        )}
      </div>
      <PromptInput />
    </div>
  )
}
