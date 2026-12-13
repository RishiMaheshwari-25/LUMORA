import { AnimatePresence, motion } from 'motion/react'
import { useSandbox } from '../../hooks/useSandbox'

const tone = { info: 'bg-ink', success: 'bg-emerald-400', error: 'bg-red-400' }

export default function Toast() {
  const { state } = useSandbox()
  const t = state.toast
  return (
    <AnimatePresence>
      {t && (
        <motion.div key={t.id} role="status"
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
          className="fixed right-4 bottom-4 z-50 flex max-w-sm items-center gap-2.5 rounded-xl border border-line bg-raised px-4 py-2.5 text-sm shadow-2xl">
          <span className={`size-2 shrink-0 rounded-full ${tone[t.kind] || tone.info}`} />
          {t.message}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
