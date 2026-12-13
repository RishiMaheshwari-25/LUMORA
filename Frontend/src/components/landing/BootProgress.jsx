import { AlertTriangle, Check } from 'lucide-react'
import Button from '../ui/Button'
import Spinner from '../ui/Spinner'
import Backdrop from '../ui/Backdrop'
import Logo from '../ui/Logo'
import { motion } from 'motion/react'
import { useSandbox } from '../../hooks/useSandbox'

const STEPS = ['Creating sandbox pod', 'Waiting for sandbox agent', 'Loading workspace']

export default function BootProgress() {
  const { state, retryBoot, reset } = useSandbox()
  const failed = state.status === 'error'
  const current = state.status === 'starting' ? 0 : 1

  return (
    <div className="relative flex h-full items-center justify-center p-6">
      <Backdrop />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative w-full max-w-md rounded-3xl panel p-8">
        <motion.div className="mb-5 w-fit" animate={failed ? { rotate: 0 } : { rotate: 360 }} transition={failed ? undefined : { duration: 9, ease: 'linear', repeat: Infinity }}>
          <Logo className="size-10" />
        </motion.div>
        <h2 className="font-display text-3xl text-zinc-100">{failed ? 'Something went wrong' : 'Setting up your sandbox'}</h2>
        {state.id && <p className="mt-1 break-all font-mono text-xs text-zinc-500">{state.id}</p>}

        {failed ? (
          <div className="mt-5 flex gap-3 rounded-lg border border-red-600/40 bg-red-950/40 p-3 text-sm text-red-200">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <span>{state.error}</span>
          </div>
        ) : (
          <ol className="mt-5 space-y-3">
            {STEPS.map((label, i) => (
              <li key={label} className={`flex items-center gap-3 text-sm ${i > current ? 'text-zinc-600' : 'text-zinc-200'}`}>
                {i < current ? <Check className="size-4 text-gold-300" /> : i === current ? <Spinner className="size-4 text-gold-300" /> : <span className="size-4 rounded-full border border-zinc-700" />}
                {label}
                {i === 1 && current === 1 && state.bootTries > 0 && <span className="text-xs text-zinc-500">(attempt {state.bootTries + 1})</span>}
              </li>
            ))}
          </ol>
        )}

        <div className="mt-6 flex gap-2">
          {failed && <Button onClick={retryBoot}>Retry</Button>}
          <Button variant="outline" onClick={reset}>{failed ? 'Back' : 'Cancel'}</Button>
        </div>
      </motion.div>
    </div>
  )
}
