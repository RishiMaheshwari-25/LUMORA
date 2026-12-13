import { useState } from 'react'
import { ArrowUp, Square } from 'lucide-react'
import { useSandbox } from '../../hooks/useSandbox'

export default function PromptInput() {
  const { state, sendMessage, stopStream } = useSandbox()
  const [text, setText] = useState('')
  const busy = state.streaming

  const submit = () => {
    if (!text.trim() || busy) return
    sendMessage(text.trim())
    setText('')
  }

  return (
    <div className="shrink-0 border-t border-white/5 p-3">
      <div className="flex items-end gap-2 rounded-2xl panel p-2 transition focus-within:border-gold-300/50">
        <textarea
          rows={2}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); submit() }
          }}
          placeholder="Describe what you want to build…"
          className="max-h-40 min-h-10 flex-1 resize-none bg-transparent px-1 text-sm outline-none placeholder:text-zinc-500"
        />
        {busy ? (
          <button onClick={stopStream} title="Stop" className="rounded-full bg-zinc-700 p-2.5 hover:bg-zinc-600"><Square className="size-4" /></button>
        ) : (
          <button onClick={submit} disabled={!text.trim()} title="Send" className="rounded-full bg-gradient-to-b from-gold-200 to-gold-400 p-2.5 text-zinc-950 transition hover:brightness-110 disabled:bg-none disabled:bg-zinc-800 disabled:text-zinc-600"><ArrowUp className="size-4" /></button>
        )}
      </div>
      <p className="mt-1.5 px-1 text-[11px] text-zinc-600">Enter to send · Shift+Enter for a new line</p>
    </div>
  )
}
