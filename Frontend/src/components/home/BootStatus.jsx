import { AlertTriangle, Check } from 'lucide-react'
import Button from '../ui/Button'
import Spinner from '../ui/Spinner'
import { useSandbox } from '../../hooks/useSandbox'

const STEPS = ['Creating sandbox pod', 'Waiting for sandbox agent', 'Loading workspace']

export default function BootStatus() {
  const { state, retryBoot, reset } = useSandbox()
  const failed = state.status === 'error'
  const current = state.status === 'starting' ? 0 : 1

  return (
    <div className="w-full max-w-sm rounded-2xl border border-line bg-raised p-5">
      <h2 className="text-lg font-semibold">{failed ? 'Something went wrong' : 'Setting up your sandbox'}</h2>
      {state.project?.title && <p className="mt-0.5 truncate text-sm text-muted">{state.project.title}</p>}

      {failed ? (
        <div role="alert" className="mt-4 flex gap-2.5 text-sm text-red-300">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <span>{state.error}</span>
        </div>
      ) : (
        <ol className="mt-4 space-y-3">
          {STEPS.map((label, i) => (
            <li key={label} className={`flex items-center gap-3 text-sm ${i > current ? 'text-faint' : ''}`}>
              {i < current ? <Check className="size-4 text-accent" /> : i === current ? <Spinner className="size-4 text-accent" /> : <span className="size-4 rounded-full border border-line" />}
              {label}
              {i === 1 && current === 1 && state.bootTries > 0 && <span className="text-xs text-faint">attempt {state.bootTries + 1}</span>}
            </li>
          ))}
        </ol>
      )}

      <div className="mt-5 flex gap-2">
        {failed && <Button onClick={retryBoot}>Retry</Button>}
        <Button variant="outline" onClick={reset}>{failed ? 'Back' : 'Cancel'}</Button>
      </div>
    </div>
  )
}
