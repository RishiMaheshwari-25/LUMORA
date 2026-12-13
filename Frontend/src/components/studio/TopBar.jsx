import { RotateCcw } from 'lucide-react'
import Button from '../ui/Button'
import { Mark, Wordmark } from '../brand/Brand'
import { PANELS } from './panels'
import { useSandbox } from '../../hooks/useSandbox'

const STATUS = {
  starting: ['bg-amber-400', 'Starting'],
  booting: ['bg-amber-400', 'Booting'],
  ready: ['bg-emerald-400', 'Live'],
  error: ['bg-red-400', 'Failed'],
}

export default function TopBar({ compact, tab, onTab, open, onToggle, onResetLayout, hasSandbox }) {
  const { state } = useSandbox()
  const [dot, label] = STATUS[state.status] || []

  return (
    <header className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 px-3 py-1.5">
      {(compact || !open.sidebar) && (
        <div className="flex items-center gap-2"><Mark className="size-6" /><Wordmark className="h-3" /></div>
      )}
      <div className="flex min-w-0 flex-1 items-center gap-2 text-sm">
        {label && (
          <>
            <span className={`size-2 shrink-0 rounded-full ${dot}`} />
            <span className="truncate" title={state.id || undefined}>{state.project?.title || state.id}</span>
            <span className="shrink-0 text-xs text-faint">{label}</span>
          </>
        )}
      </div>

      <div role="group" aria-label="Panels" className={`flex items-center gap-0.5 rounded-xl border border-line p-0.5 ${compact ? 'w-full justify-between' : ''}`}>
        {PANELS.map(({ id, label: name, icon: Icon }) => {
          const locked = !hasSandbox && ['code', 'preview', 'terminal'].includes(id)
          const on = !locked && (compact ? tab === id : open[id])
          return (
            <button key={id} type="button" disabled={locked} aria-pressed={on} onClick={() => (compact ? onTab(id) : onToggle(id))}
              title={locked ? `${name} opens when you create a sandbox` : compact ? name : `${on ? 'Hide' : 'Show'} ${name}`}
              className={`flex h-7 items-center gap-1.5 rounded-lg px-2.5 text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:text-faint ${on ? 'bg-hover text-ink' : 'text-faint hover:text-ink'}`}>
              <Icon className="size-3.5" /><span className="hidden sm:inline">{name}</span>
            </button>
          )
        })}
      </div>
      {!compact && <Button variant="ghost" size="sm" onClick={onResetLayout} title="Restore default panel sizes"><RotateCcw className="size-3.5" />Reset layout</Button>}
    </header>
  )
}
