import { useEffect, useRef } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { motion } from 'motion/react'
import Logo from '../ui/Logo'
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
            <Logo className="mb-4 size-10 drop-shadow-[0_0_18px_rgb(226_178_95/0.55)]" />
            <h3 className="font-display text-3xl text-zinc-100">What do you want to build?</h3>
            <p className="mt-1 text-sm text-zinc-500">The AI edits the code inside your sandbox.</p>
            <div className="mt-5 flex w-full max-w-xs flex-col gap-2">
              {SUGGESTIONS.map((s, i) => (
                <motion.button key={s} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.08 }} onClick={() => sendMessage(s)}
                  className="group flex items-center gap-2 rounded-2xl panel px-3.5 py-2.5 text-left text-xs text-zinc-300 transition-colors hover:border-gold-300/40 hover:text-zinc-100">
                  <span className="flex-1">{s}</span>
                  <ArrowUpRight className="size-3.5 shrink-0 text-zinc-600 group-hover:text-gold-300" />
                </motion.button>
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
