import { useState } from 'react'
import { PanelLeftClose, RefreshCw, Search, SquarePen } from 'lucide-react'
import Button from '../ui/Button'
import Spinner from '../ui/Spinner'
import { Mark, Wordmark } from '../brand/Brand'
import { useSandbox } from '../../hooks/useSandbox'

export default function Sidebar({ projects, onNew, onOpen, onHide, className = '', style }) {
  const { state } = useSandbox()
  const [query, setQuery] = useState('')
  const list = projects.projects
  const shown = list?.filter((p) => p.title.toLowerCase().includes(query.trim().toLowerCase()))

  return (
    <nav aria-label="Projects" style={style} className={`min-h-0 min-w-0 flex-col gap-2 px-1.5 py-1 ${className}`}>
      <div className="flex h-10 shrink-0 items-center gap-2.5 pl-1">
        <Mark className="size-7 shrink-0" />
        <Wordmark className="h-3.5 min-w-0" />
        {onHide && <Button variant="ghost" size="icon" onClick={onHide} title="Hide sidebar" aria-label="Hide sidebar" className="ml-auto"><PanelLeftClose className="size-4" /></Button>}
      </div>

      <Button variant="outline" onClick={onNew} className="w-full justify-start"><SquarePen className="size-4" />New project</Button>

      <label className="flex h-9 shrink-0 items-center gap-2 rounded-lg px-4 text-muted focus-within:bg-raised hover:bg-raised">
        <Search className="size-4 shrink-0" />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search" aria-label="Search projects"
          className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted" />
      </label>

      <div className="mt-2 flex items-center justify-between pl-2 text-xs text-faint">
        Projects
        <Button variant="ghost" size="icon" onClick={projects.reload} title="Reload projects" aria-label="Reload projects"><RefreshCw className="size-3.5" /></Button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {projects.error ? (
          <p className="px-2 text-xs text-red-300">{projects.error.message}</p>
        ) : list === null ? (
          <div className="flex justify-center py-4 text-faint"><Spinner /></div>
        ) : shown.length === 0 ? (
          <p className="px-2 text-xs text-faint">{list.length ? 'No match.' : 'Your projects will appear here.'}</p>
        ) : (
          <ul className="space-y-0.5">
            {shown.map((p) => {
              const active = state.project?._id === p._id
              return (
                <li key={p._id}>
                  <button type="button" onClick={() => onOpen(p)} disabled={state.status === 'starting'} title={p.title} aria-current={active || undefined}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-sm transition-colors disabled:opacity-50 ${active ? 'bg-raised text-ink' : 'text-muted hover:bg-raised hover:text-ink'}`}>
                    <span className="flex size-5 shrink-0 items-center justify-center rounded bg-hover text-[10px] font-semibold uppercase">{p.title.charAt(0)}</span>
                    <span className="truncate">{p.title}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </nav>
  )
}
