import { AlertTriangle, Check } from 'lucide-react'
import Button from '../ui/Button'
import Spinner from '../ui/Spinner'
import { useSandbox } from '../../hooks/useSandbox'

const STEPS = ['Creating sandbox', 'Waiting for the sandbox agent', 'Loading files']

// What the preview area shows until a sandbox is running.
export default function PreviewStatus() {
  const { state, retryBoot, reset } = useSandbox()
  const launching = state.status === 'starting' || state.status === 'booting'
  const current = state.status === 'starting' ? 0 : 1

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-10 shrink-0 items-center border-b border-line px-3 text-xs font-medium text-muted">Preview</div>
      <div className="flex min-h-0 flex-1 overflow-y-auto p-6">
        <div className="m-auto w-full max-w-xs">
          {state.status === 'idle' && (
            <div className="text-center">
              {/* outline of a page waiting to be built */}
              <div aria-hidden="true" className="mb-5 space-y-2 rounded-xl border border-dashed border-line p-3">
                <div className="h-2 w-1/3 rounded bg-line" />
                <div className="bg-dusk h-20 rounded-lg opacity-60" />
                <div className="grid grid-cols-3 gap-2"><div className="h-10 rounded-md bg-raised" /><div className="h-10 rounded-md bg-raised" /><div className="h-10 rounded-md bg-raised" /></div>
              </div>
              <p className="text-sm font-medium">Your site appears here</p>
              <p className="mt-1 text-xs leading-5 text-muted">Send a prompt or pick a project to see it live.</p>
            </div>
          )}

          {launching && (
            <div role="status">
              <ol className="space-y-3">
                {STEPS.map((label, i) => (
                  <li key={label} className={`flex items-center gap-3 text-sm ${i > current ? 'text-faint' : 'text-ink'}`}>
                    {i < current ? <Check className="size-4 text-emerald-400" /> : i === current ? <Spinner className="size-4 text-sky" /> : <span className="size-4 rounded-full border border-line" />}
                    {label}
                    {i === 1 && current === 1 && state.bootTries > 0 && <span className="text-xs text-muted">(attempt {state.bootTries + 1})</span>}
                  </li>
                ))}
              </ol>
              <Button variant="outline" size="sm" onClick={reset} className="mt-5">Cancel</Button>
            </div>
          )}

          {state.status === 'error' && (
            <div role="alert">
              <p className="flex items-center gap-2 text-sm font-medium"><AlertTriangle className="size-4 text-red-400" />The sandbox did not start</p>
              <p className="mt-2 text-xs leading-5 break-words text-muted">{state.error}</p>
              <div className="mt-4 flex gap-2">
                <Button size="sm" onClick={retryBoot}>Retry</Button>
                <Button variant="outline" size="sm" onClick={reset}>Back</Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
