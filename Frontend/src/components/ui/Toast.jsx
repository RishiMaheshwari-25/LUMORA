import { useSandbox } from '../../hooks/useSandbox'

const tone = {
  info: 'border-zinc-700 bg-zinc-900',
  success: 'border-emerald-600/50 bg-emerald-950 text-emerald-100',
  error: 'border-red-600/50 bg-red-950 text-red-100',
}

export default function Toast() {
  const { state } = useSandbox()
  const t = state.toast
  if (!t) return null
  return (
    <div role="status" className={`fixed bottom-4 right-4 z-50 max-w-sm rounded-lg border px-4 py-2.5 text-sm shadow-xl ${tone[t.kind] || tone.info}`}>
      {t.message}
    </div>
  )
}
