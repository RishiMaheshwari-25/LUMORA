import { useCallback, useEffect, useState } from 'react'
import { createProject, listProjects } from '../api/sandboxApi'

export function useProjects() {
  const [projects, setProjects] = useState(null) // null while loading
  const [error, setError] = useState(null)
  const [authed, setAuthed] = useState(null) // null until the server has answered

  const load = useCallback((signal) =>
    listProjects({ signal }).then(
      (list) => { setProjects([...list].reverse()); setError(null); setAuthed(true) },
      (err) => {
        if (signal?.aborted) return
        setProjects([])
        setError(err)
        if (err.status === 401) setAuthed(false)
      },
    ), [])

  useEffect(() => {
    const ac = new AbortController()
    load(ac.signal)
    return () => ac.abort()
  }, [load])

  const reload = useCallback(() => { setProjects(null); setError(null); load() }, [load])

  const create = useCallback(async (title) => {
    try {
      const project = await createProject(title)
      setProjects((list) => [project, ...(list || [])])
      return project
    } catch (err) {
      if (err.status === 401) { setError(err); setAuthed(false) }
      throw err
    }
  }, [])

  return { projects, error, authed, reload, create }
}
