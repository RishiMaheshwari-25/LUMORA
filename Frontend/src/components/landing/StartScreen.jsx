import { useCallback, useEffect, useState } from 'react'
import { ArrowRight, FolderOpen, LogIn, Plus } from 'lucide-react'
import { motion } from 'motion/react'
import Button from '../ui/Button'
import Spinner from '../ui/Spinner'
import Backdrop from '../ui/Backdrop'
import Logo from '../ui/Logo'
import { useSandbox } from '../../hooks/useSandbox'
import { createProject, listProjects } from '../../api/sandboxApi'

const rise = (delay) => ({
  initial: { opacity: 0, y: 18, filter: 'blur(8px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
  transition: { duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] },
})

export default function StartScreen() {
  const { state, start, toast } = useSandbox()
  const [projects, setProjects] = useState(null) // null while loading
  const [error, setError] = useState(null)
  const [title, setTitle] = useState('')
  const [creating, setCreating] = useState(false)

  const starting = state.status === 'starting'
  const busy = starting || creating
  const signedOut = error?.status === 401

  const load = useCallback((signal) =>
    listProjects({ signal }).then(
      (list) => { setProjects([...list].reverse()); setError(null) },
      (err) => { if (!signal?.aborted) { setProjects([]); setError(err) } },
    ), [])

  useEffect(() => {
    const ac = new AbortController()
    load(ac.signal)
    return () => ac.abort()
  }, [load])

  const retry = () => {
    setProjects(null)
    setError(null)
    load()
  }

  const create = async (e) => {
    e.preventDefault()
    const name = title.trim()
    if (!name || busy) return
    setCreating(true)
    try {
      start(await createProject(name))
    } catch (err) {
      if (err.status === 401) setError(err)
      else toast(err.message, 'error')
    } finally {
      setCreating(false)
    }
  }

  return (
    <div className="relative h-full overflow-y-auto">
      <Backdrop />
      <div className="relative mx-auto flex min-h-full w-full max-w-4xl flex-col px-6 py-6">
        <header className="flex items-center gap-2.5">
          <Logo className="size-6" />
          <span className="font-display text-2xl tracking-wide text-zinc-100">Lumora</span>
        </header>

        <main className="flex flex-1 flex-col items-center justify-center py-14 text-center">
          <motion.h1 {...rise(0)} className="font-display text-5xl leading-[1.02] tracking-tight text-balance text-zinc-100 sm:text-7xl">
            Describe it. Watch it<br className="hidden sm:block" />{' '}
            <em className="animate-shimmer pr-1 text-gilded">come to light.</em>
          </motion.h1>
          <motion.p {...rise(0.12)} className="mt-5 max-w-md text-base text-pretty text-zinc-400">
            Spin up an isolated sandbox, describe the website you want, and watch it appear live.
          </motion.p>

          <motion.div {...rise(0.24)} className="mt-10 flex w-full max-w-xl flex-col items-center">
            {signedOut ? (
              <a href="/api/auth/google" className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-b from-gold-200 to-gold-400 px-7 py-3 text-base font-medium text-zinc-950 shadow-[0_12px_40px_-14px_rgb(226_178_95/0.9)] transition hover:brightness-110">
                <LogIn className="size-4" />Sign in with Google
              </a>
            ) : (
              <form onSubmit={create} className="flex w-full gap-2 rounded-full panel p-1.5 transition focus-within:border-gold-300/50">
                <input value={title} onChange={(e) => setTitle(e.target.value)} disabled={busy} required
                  placeholder="Name your new project" aria-label="Project title"
                  className="min-w-0 flex-1 bg-transparent px-4 text-base text-zinc-100 outline-none placeholder:text-zinc-500" />
                <Button type="submit" disabled={busy || !title.trim()}>
                  {creating ? <Spinner /> : <Plus className="size-4" />}Create
                </Button>
              </form>
            )}

            {starting && (
              <p role="status" className="mt-5 flex items-center justify-center gap-2 text-sm text-gold-200">
                <Spinner />Starting sandbox for {state.project?.title}…
              </p>
            )}
          </motion.div>

          {!signedOut && (
            <section className="mt-12 w-full">
              {error ? (
                <div className="text-sm text-red-300">
                  <p>{error.message}</p>
                  <Button variant="outline" size="sm" className="mt-2" onClick={retry}>Retry</Button>
                </div>
              ) : projects === null ? (
                <div className="flex justify-center text-zinc-500"><Spinner /></div>
              ) : projects.length > 0 && (
                <div className="text-left">
                  <h2 className="mb-3 font-display text-2xl text-zinc-200">Your projects</h2>
                  <ul className="grid max-h-72 gap-3 overflow-y-auto p-0.5 sm:grid-cols-2 lg:grid-cols-3">
                    {projects.map((p, i) => (
                      <motion.li key={p._id} {...rise(0.3 + Math.min(i, 8) * 0.05)}>
                        <button onClick={() => start(p)} disabled={busy}
                          className="group flex w-full items-center gap-3 rounded-2xl panel p-3.5 text-sm transition hover:border-gold-300/40 disabled:cursor-not-allowed disabled:opacity-50">
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-gold-300/20 bg-gold-300/10">
                            <FolderOpen className="size-4 text-gold-300" />
                          </span>
                          <span className="min-w-0 flex-1 truncate text-left text-zinc-100">{p.title}</span>
                          <ArrowRight className="size-4 shrink-0 text-zinc-600 transition group-hover:translate-x-0.5 group-hover:text-gold-300" />
                        </button>
                      </motion.li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}
        </main>
      </div>
    </div>
  )
}
