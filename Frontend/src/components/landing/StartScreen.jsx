import { Sparkles, Play } from 'lucide-react'
import Button from '../ui/Button'
import Spinner from '../ui/Spinner'
import { useSandbox } from '../../hooks/useSandbox'

export default function StartScreen() {
  const { state, start } = useSandbox()
  const loading = state.status === 'starting'
  return (
    <div className="flex h-full items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900/60 p-10 text-center shadow-2xl backdrop-blur">
        <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500">
          <Sparkles className="size-7 text-white" />
        </div>
        <h1 className="text-3xl font-semibold tracking-tight">Lumora</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Spin up an isolated sandbox, describe the website you want, and watch it appear live.
        </p>
        <Button size="lg" className="mt-8 w-full" onClick={start} disabled={loading}>
          {loading ? <Spinner /> : <Play className="size-4" />}
          {loading ? 'Creating sandbox…' : 'Start Sandbox'}
        </Button>
      </div>
    </div>
  )
}
