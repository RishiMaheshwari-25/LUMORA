import { ExternalLink, Plus, RefreshCw } from 'lucide-react'
import Button from '../ui/Button'
import Logo from '../ui/Logo'
import { useSandbox } from '../../hooks/useSandbox'

export default function TopBar() {
  const { state, reset, reloadPreview } = useSandbox()
  return (
    <header className="relative flex h-13 shrink-0 items-center gap-3 border-b border-white/5 bg-zinc-950 px-4 after:absolute after:inset-x-0 after:-bottom-px after:h-px after:bg-gradient-to-r after:from-transparent after:via-gold-300/40 after:to-transparent">
      <div className="flex items-center gap-2 font-display text-xl tracking-wide text-zinc-100">
        <Logo className="size-5" /> Lumora
      </div>
      <div className="flex min-w-0 items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-zinc-300">
        <span className="size-2 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_10px_2px_rgb(52_211_153/0.5)]" />
        <span className="truncate font-mono" title={state.id}>{state.project?.title || state.id}</span>
      </div>
      <div className="ml-auto flex items-center gap-1">
        <Button variant="ghost" size="sm" onClick={reloadPreview} title="Reload preview"><RefreshCw className="size-3.5" /><span className="hidden sm:inline">Reload</span></Button>
        <a href={state.previewUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium text-zinc-300 hover:bg-white/5">
          <ExternalLink className="size-3.5" /><span className="hidden sm:inline">Open</span>
        </a>
        <Button variant="outline" size="sm" onClick={reset}><Plus className="size-3.5" />New</Button>
      </div>
    </header>
  )
}
