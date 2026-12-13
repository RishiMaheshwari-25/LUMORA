import { useRef, useState } from 'react'
import { PanelLeftClose, PanelLeftOpen, RotateCcw, Search, SquarePen } from 'lucide-react'
import Splitter from './Splitter'
import Logo from '../ui/Logo'
import Spinner from '../ui/Spinner'
import { useLayout } from '../../hooks/useLayout'
import { useSandbox } from '../../hooks/useSandbox'
import { confirmDiscard } from '../../lib/confirmDiscard'

const item = 'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition-colors'
const iconButton = 'rounded-lg p-2 text-muted transition-colors hover:bg-raised hover:text-ink'

export default function Sidebar({ projects, collapsed = false, onNavigate }) {
  const { state, start, reset } = useSandbox()
  const { layout, resize, restore, toggle, resetAll } = useLayout()
  const [query, setQuery] = useState('')
  const ref = useRef(null)
  const { projects: list, error, signedOut, reload } = projects
  const matches = (list || []).filter((p) => p.title.toLowerCase().includes(query.trim().toLowerCase()))

  const open = (project) => {
    if (project._id === state.project?._id && state.status !== 'error') return onNavigate?.()
    if (!confirmDiscard(state)) return
    start(project)
    onNavigate?.()
  }
  const fresh = () => {
    if (!confirmDiscard(state)) return
    reset()
    onNavigate?.()
  }

  if (collapsed) {
    return (
      <nav className="flex w-14 shrink-0 flex-col items-center gap-2 py-3">
        <Logo compact />
        <button type="button" onClick={() => toggle('sidebar')} title="Open sidebar" className={iconButton}><PanelLeftOpen className="size-4.5" /></button>
        <button type="button" onClick={fresh} title="New project" className={iconButton}><SquarePen className="size-4.5" /></button>
      </nav>
    )
  }

  return (
    <>
      <nav ref={ref} style={{ width: onNavigate ? 264 : layout.sidebar }} className="flex min-h-0 shrink-0 flex-col gap-3 py-3 pl-3">
        <div className="flex items-center justify-between pl-1">
          <Logo />
          {!onNavigate && (
            <button type="button" onClick={() => toggle('sidebar')} title="Collapse sidebar" className={iconButton}><PanelLeftClose className="size-4.5" /></button>
          )}
        </div>

        <button type="button" onClick={fresh} className={`${item} mt-2 bg-raised font-medium hover:bg-line`}>
          <SquarePen className="size-4" />New project
        </button>
        <label className={`${item} text-muted focus-within:bg-surface`}>
          <Search className="size-4 shrink-0" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search projects" aria-label="Search projects"
            className="min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-muted" />
        </label>

        <div className="flex min-h-0 flex-1 flex-col">
          <h2 className="px-2.5 pb-1.5 text-xs font-medium text-faint">Projects</h2>
          <div className="min-h-0 flex-1 overflow-y-auto">
            {list === null ? (
              <div className="px-2.5 py-2 text-muted"><Spinner /></div>
            ) : signedOut ? (
              <p className="px-2.5 text-xs leading-5 text-muted">Sign in to see your projects.</p>
            ) : error ? (
              <div className="px-2.5 text-xs leading-5 text-muted">
                <p>{error.message}</p>
                <button type="button" onClick={reload} className="mt-1 font-medium text-ink underline underline-offset-2">Try again</button>
              </div>
            ) : matches.length === 0 ? (
              <p className="px-2.5 text-xs leading-5 text-muted">{query ? 'No project matches.' : 'Your first prompt creates a project.'}</p>
            ) : (
              <ul>
                {matches.map((p) => (
                  <li key={p._id}>
                    <button type="button" onClick={() => open(p)} title={p.title}
                      className={`${item} ${p._id === state.project?._id ? 'bg-raised text-ink' : 'text-muted hover:bg-surface hover:text-ink'}`}>
                      <span className="flex size-5 shrink-0 items-center justify-center rounded-md border border-line bg-surface text-[11px] font-semibold uppercase">{p.title.charAt(0)}</span>
                      <span className="truncate">{p.title}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <button type="button" onClick={resetAll} className={`${item} text-muted hover:bg-surface hover:text-ink`}>
          <RotateCcw className="size-4" />Reset layout
        </button>
      </nav>
      {onNavigate ? <div className="w-3" /> : (
        <Splitter target={ref} label="Resize sidebar" onResize={(px) => resize('sidebar', px)} onReset={() => restore('sidebar')} />
      )}
    </>
  )
}
