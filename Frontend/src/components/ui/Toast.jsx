import { AnimatePresence, motion } from 'motion/react'
import { useSandbox } from '../../hooks/useSandbox'

const tone = {
  info: 'border-white/10 bg-zinc-900/90',
  success: 'border-emerald-500/30 bg-emerald-950/90 text-emerald-100',
  error: 'border-red-500/30 bg-red-950/90 text-red-100',
}

export default function Toast() {
  const { state } = useSandbox()
  const t = state.toast
  return (
    <AnimatePresence>
      {t && (
        <motion.div key={t.id} role="status"
          initial={{ opacity: 0, y: 16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8 }}
          className={`fixed bottom-4 right-4 z-50 max-w-sm rounded-xl border px-4 py-2.5 text-sm shadow-2xl backdrop-blur ${tone[t.kind] || tone.info}`}>
          {t.message}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
