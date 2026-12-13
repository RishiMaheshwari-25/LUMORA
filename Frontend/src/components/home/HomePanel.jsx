import { useState } from 'react'
import { ArrowRight, PanelLeftClose } from 'lucide-react'
import BootStatus from './BootStatus'
import Button from '../ui/Button'
import Spinner from '../ui/Spinner'
import { useSandbox } from '../../hooks/useSandbox'
import { HOME } from '../../content'

const DRAFT_KEY = 'lumora.title' // survives the Google sign-in redirect

export default function HomePanel({ projects, onHide, className = '', style }) {
  const { state, start, toast } = useSandbox()
  const [title, setTitle] = useState(() => sessionStorage.getItem(DRAFT_KEY) || '')
  const [creating, setCreating] = useState(false)

  const edit = (v) => { setTitle(v); sessionStorage.setItem(DRAFT_KEY, v) }

  const submit = async (e) => {
    e.preventDefault()
    const name = title.trim()
    if (!name || creating) return
    setCreating(true)
    try {
      const project = await projects.create(name)
      sessionStorage.removeItem(DRAFT_KEY)
      start(project)
    } catch (err) {
      if (err.status !== 401) toast(err.message, 'error') // 401 swaps the form for the sign-in button
    } finally {
      setCreating(false)
    }
  }

  return (
    <section aria-label="Home" style={style} className={`relative flex min-h-0 min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-ember ${className}`}>
      {onHide && <Button variant="ghost" size="icon" onClick={onHide} title="Hide prompt panel" aria-label="Hide prompt panel" className="absolute top-2 right-2"><PanelLeftClose className="size-4" /></Button>}
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 py-8">
        <div className="m-auto flex w-full max-w-xl flex-col items-center gap-5">
          {state.status === 'idle' ? (
            <>
              <div className="text-center">
                <h1 className="text-3xl font-semibold tracking-tight text-balance">{HOME.title}</h1>
                <p className="mt-2 text-sm text-pretty text-ink/70">{HOME.subtitle}</p>
              </div>
              <form onSubmit={submit} className="flex w-full items-center gap-2 rounded-2xl border border-line bg-raised p-2 shadow-[0_18px_40px_-24px_black] transition-colors focus-within:border-faint">
                  <input value={title} onChange={(e) => edit(e.target.value)} disabled={creating} autoFocus required maxLength={80}
                    aria-label="Project title" placeholder={HOME.placeholder}
                    className="min-w-0 flex-1 bg-transparent px-2.5 text-sm outline-none placeholder:text-faint" />
                  <Button type="submit" disabled={creating || !title.trim()}>
                    {creating ? <Spinner /> : <ArrowRight className="size-4" />}Create project
                  </Button>
                </form>
            </>
          ) : (
            <BootStatus />
          )}
        </div>
      </div>
    </section>
  )
}
