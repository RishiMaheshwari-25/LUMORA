import { AlertTriangle } from 'lucide-react'
import { motion } from 'motion/react'
import ActivityStep from './ActivityStep'
import Spinner from '../ui/Spinner'

// Minimal renderer: plain text with ``` fenced code blocks.
function RichText({ text }) {
  return text.split(/```/).map((part, i) =>
    i % 2 ? (
      <pre key={i} className="my-2 overflow-x-auto rounded-md bg-zinc-950 p-2.5 font-mono text-xs">{part.replace(/^\w*\n/, '')}</pre>
    ) : (
      <span key={i} className="whitespace-pre-wrap">{part}</span>
    ),
  )
}

export default function Message({ msg }) {
  if (msg.role === 'user') {
    return (
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex justify-end">
        <div className="max-w-[85%] rounded-2xl rounded-br-sm border border-gold-300/25 bg-gold-300/10 px-3.5 py-2 text-sm break-words whitespace-pre-wrap text-gold-100">{msg.text}</div>
      </motion.div>
    )
  }
  const streaming = msg.status === 'streaming'
  return (
    <div className="space-y-2">
      {msg.steps.map((s) => <ActivityStep key={s.id} step={s} />)}
      {msg.text && <div className="text-sm leading-relaxed text-zinc-200"><RichText text={msg.text} /></div>}
      {streaming && !msg.steps.length && !msg.text && (
        <div className="flex items-center gap-2 text-xs text-zinc-500"><Spinner className="size-3.5" />Thinking…</div>
      )}
      {msg.status === 'done' && !msg.text && msg.steps.length > 0 && <div className="text-xs text-emerald-400">Done. Your changes are live in the preview.</div>}
      {msg.status === 'stopped' && <div className="text-xs text-zinc-500">Stopped.</div>}
      {msg.status === 'error' && (
        <div className="flex items-start gap-2 rounded-md border border-red-600/40 bg-red-950/40 px-2.5 py-1.5 text-xs text-red-200">
          <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />{msg.error}
        </div>
      )}
    </div>
  )
}
