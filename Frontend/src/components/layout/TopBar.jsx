import { ExternalLink, Plus, RefreshCw, Sparkles } from 'lucide-react'
import Button from '../ui/Button'
import { useSandbox } from '../../hooks/useSandbox'

export default function TopBar() {
  const { state, reset, reloadPreview } = useSandbox()
  return (
    <header className="flex h-12 shrink-0 items-center gap-3 border-b border-zinc-800 bg-zinc-950 px-4">
      <div className="flex items-center gap-2 font-semibold">
        <Sparkles className="size-4 text-violet-400" /> Lumora
      </div>
      <div className="flex min-w-0 items-center gap-2 text-xs text-zinc-400">
        <span className="size-2 shrink-0 rounded-full bg-emerald-400" />
        <span className="truncate font-mono">{state.id}</span>
      </div>
      <div className="ml-auto flex items-center gap-1">
        <Button variant="ghost" size="sm" onClick={reloadPreview} title="Reload preview"><RefreshCw className="size-3.5" /><span className="hidden sm:inline">Reload</span></Button>
        <a href={state.previewUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-zinc-300 hover:bg-zinc-800">
          <ExternalLink className="size-3.5" /><span className="hidden sm:inline">Open</span>
        </a>
        <Button variant="outline" size="sm" onClick={reset}><Plus className="size-3.5" />New</Button>
      </div>
    </header>
  )
}
