import { ArrowUp, Square } from 'lucide-react'
import Spinner from '../ui/Spinner'
import Splitter from '../layout/Splitter'

// The prompt box. Its height is user-resizable: handle on top (chat) or bottom (home).
export default function Composer({ value, onChange, onSubmit, onStop, busy, pending, height, onResize, onResetHeight, handle = 'top', placeholder }) {
  const submit = () => { if (value.trim() && !busy && !pending) onSubmit(value.trim()) }
  const grip = (
    <Splitter orientation="horizontal" label="Resize prompt box" onReset={onResetHeight}
      onDrag={(d) => onResize(handle === 'top' ? -d : d)} />
  )

  return (
    <div className="w-full">
      {handle === 'top' && grip}
      <div className="rounded-2xl border border-line bg-raised p-2.5 shadow-[0_18px_40px_-24px_black] transition-colors focus-within:border-faint">
        <textarea
          value={value}
          style={{ height }}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); submit() }
          }}
          aria-label="Prompt"
          placeholder={placeholder}
          className="block max-h-[50vh] w-full resize-none bg-transparent px-1.5 py-1 text-sm leading-6 outline-none placeholder:text-faint"
        />
        <div className="flex items-center justify-between gap-2 pt-1.5">
          <span className="truncate px-1.5 text-[11px] text-faint">Enter to send · Shift+Enter for a new line</span>
          {busy ? (
            <button type="button" onClick={onStop} title="Stop" aria-label="Stop" className="flex size-8 shrink-0 items-center justify-center rounded-full bg-hover"><Square className="size-3.5" /></button>
          ) : (
            <button type="button" onClick={submit} disabled={!value.trim() || pending} title="Send" aria-label="Send"
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-ink text-canvas transition-colors hover:bg-white disabled:bg-hover disabled:text-faint">
              {pending ? <Spinner /> : <ArrowUp className="size-4" />}
            </button>
          )}
        </div>
      </div>
      {handle === 'bottom' && grip}
    </div>
  )
}
