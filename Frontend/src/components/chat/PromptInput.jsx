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
    <div className="shrink-0 border-t border-zinc-800 p-3">
      <div className="flex items-end gap-2 rounded-xl border border-zinc-700 bg-zinc-900 p-2 focus-within:border-violet-500">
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
          <button onClick={stopStream} title="Stop" className="rounded-lg bg-zinc-700 p-2 hover:bg-zinc-600"><Square className="size-4" /></button>
        ) : (
          <button onClick={submit} disabled={!text.trim()} title="Send" className="rounded-lg bg-violet-600 p-2 hover:bg-violet-500 disabled:bg-zinc-700 disabled:text-zinc-500"><ArrowUp className="size-4" /></button>
        )}
      </div>
      <p className="mt-1.5 px-1 text-[11px] text-zinc-600">Enter to send · Shift+Enter for a new line</p>
    </div>
  )
}
