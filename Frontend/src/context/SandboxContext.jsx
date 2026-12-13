import { useCallback, useEffect, useMemo, useReducer, useRef } from 'react'
import { SandboxContext } from './context'
import { initialState, reducer } from './reducer'
import { startSandbox } from '../api/sandboxApi'
import { listFiles, readFiles, updateFiles } from '../api/agentApi'
import { streamChat } from '../api/aiApi'
import { parseAgentEvent } from '../lib/parseAgentEvent'
import { waitForReady } from '../lib/waitForReady'
import { isBinary, toRel } from '../lib/paths'

const STORAGE_KEY = 'lumora.sandbox'
const uid = () => Math.random().toString(36).slice(2, 10)

export function SandboxProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState)
  const stateRef = useRef(state)
  const bootAbort = useRef(null)
  const chatAbort = useRef(null)
  const toastTimer = useRef(null)
  const run = useRef(0) // bumped on start/reset so late responses are ignored

  useEffect(() => { stateRef.current = state }, [state])

  const toast = useCallback((message, kind = 'info') => {
    clearTimeout(toastTimer.current)
    dispatch({ type: 'TOAST', toast: { message, kind, id: uid() } })
    toastTimer.current = setTimeout(() => dispatch({ type: 'TOAST', toast: null }), 4000)
  }, [])

  const loadFile = useCallback(async (path, { force = false } = {}) => {
    const { id, contents } = stateRef.current
    if (!id || isBinary(path)) return
    if (!force && path in contents) return
    try {
      const res = await readFiles(id, [path])
      const content = res[toRel(path)]
      if (typeof content !== 'string' || content.startsWith('Error reading file')) {
        dispatch({ type: 'FILE_ERROR', error: content || 'Could not read file' })
        return
      }
      dispatch({ type: 'FILE_LOADED', path, content })
    } catch (err) {
      dispatch({ type: 'FILE_ERROR', error: err.message })
    }
  }, [])

  const openFile = useCallback((path) => {
    dispatch({ type: 'OPEN_FILE', path })
    loadFile(path)
  }, [loadFile])

  const refreshFiles = useCallback(async () => {
    const { id, activeFile, drafts } = stateRef.current
    if (!id) return
    try {
      const files = await listFiles(id)
      dispatch({ type: 'FILES', files })
      if (activeFile && files.includes(activeFile) && !(activeFile in drafts)) loadFile(activeFile, { force: true })
    } catch (err) {
      toast(err.message, 'error')
    }
  }, [loadFile, toast])

  const boot = useCallback(async (id) => {
    bootAbort.current?.abort()
    const ac = new AbortController()
    bootAbort.current = ac
    try {
      const files = await waitForReady(id, { signal: ac.signal, onTick: (n) => dispatch({ type: 'BOOT_TICK', n }) })
      dispatch({ type: 'READY', files })
      const first = ['src/App.jsx', 'src/App.tsx'].find((f) => files.includes(f)) || files[0]
      if (first) {
        dispatch({ type: 'OPEN_FILE', path: first })
        loadFile(first)
      }
    } catch (err) {
      if (ac.signal.aborted) return
      sessionStorage.removeItem(STORAGE_KEY)
      dispatch({ type: 'ERROR', error: err.message })
    }
  }, [loadFile])

  const start = useCallback(async (project) => {
    const current = ++run.current
    bootAbort.current?.abort()
    chatAbort.current?.abort()
    sessionStorage.removeItem(STORAGE_KEY)
    dispatch({ type: 'STARTING', project })
    try {
      const res = await startSandbox(project._id)
      if (current !== run.current) return
      if (!res?.sandboxId) throw new Error(res?.message || 'Sandbox API returned no sandboxId')
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ project, id: res.sandboxId, previewUrl: res.previewUrl }))
      dispatch({ type: 'BOOTING', project, id: res.sandboxId, previewUrl: res.previewUrl })
      boot(res.sandboxId)
    } catch (err) {
      if (current === run.current) dispatch({ type: 'ERROR', error: err.message })
    }
  }, [boot])

  const retryBoot = useCallback(() => {
    const { project, id, previewUrl } = stateRef.current
    if (!id) return start(project)
    dispatch({ type: 'BOOTING', project, id, previewUrl })
    boot(id)
  }, [boot, start])

  const reset = useCallback(() => {
    run.current++
    bootAbort.current?.abort()
    chatAbort.current?.abort()
    sessionStorage.removeItem(STORAGE_KEY)
    dispatch({ type: 'RESET' })
  }, [])

  // Restore a session after page refresh
  useEffect(() => {
    let saved
    try { saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY)) } catch { /* ignore */ }
    if (saved?.id) {
      dispatch({ type: 'BOOTING', project: saved.project, id: saved.id, previewUrl: saved.previewUrl })
      boot(saved.id)
    }
    return () => bootAbort.current?.abort()
  }, [boot])

  const sendMessage = useCallback(async (text) => {
    const { id, streaming } = stateRef.current
    if (!id || streaming || !text.trim()) return
    const asstId = uid()
    dispatch({ type: 'SEND', text, userId: uid(), asstId })
    const ac = new AbortController()
    chatAbort.current = ac
    let changed = false
    let received = 0
    try {
      await streamChat({
        message: text,
        projectId: id,
        signal: ac.signal,
        onData: (chunk) => {
          received++
          const ev = parseAgentEvent(chunk)
          dispatch({ type: 'STREAM_EVENT', id: asstId, ev })
          if (ev.type === 'done' && ev.changed) {
            changed = true
            refreshFiles()
          }
        },
      })
      if (received === 0) throw new Error('The AI service returned no response. The model may be overloaded (503) or the request failed - check the ai-orchestration logs and try again.')
      dispatch({ type: 'STREAM_END', id: asstId, status: 'done' })
    } catch (err) {
      if (ac.signal.aborted) dispatch({ type: 'STREAM_END', id: asstId, status: 'stopped' })
      else dispatch({ type: 'STREAM_END', id: asstId, status: 'error', error: err.message })
    }
    if (stateRef.current.id !== id) return // the user moved to another project
    await refreshFiles()
    if (changed) setTimeout(() => dispatch({ type: 'RELOAD_PREVIEW' }), 800)
  }, [refreshFiles])

  const stopStream = useCallback(() => chatAbort.current?.abort(), [])

  const setDraft = useCallback((path, content) => dispatch({ type: 'DRAFT', path, content }), [])
  const discardDraft = useCallback((path) => dispatch({ type: 'DISCARD_DRAFT', path }), [])

  const saveFile = useCallback(async (path) => {
    const { id, drafts } = stateRef.current
    const content = drafts[path]
    if (!id || content === undefined) return
    try {
      await updateFiles(id, [{ file: path, content }])
      dispatch({ type: 'FILE_SAVED', path, content })
      toast(`Saved ${path}`, 'success')
    } catch (err) {
      toast(`Save failed: ${err.message}`, 'error')
    }
  }, [toast])

  const reloadPreview = useCallback(() => dispatch({ type: 'RELOAD_PREVIEW' }), [])

  const value = useMemo(() => ({
    state, start, retryBoot, reset, sendMessage, stopStream,
    openFile, refreshFiles, setDraft, discardDraft, saveFile, reloadPreview, toast,
  }), [state, start, retryBoot, reset, sendMessage, stopStream, openFile, refreshFiles, setDraft, discardDraft, saveFile, reloadPreview, toast])

  return <SandboxContext.Provider value={value}>{children}</SandboxContext.Provider>
}
