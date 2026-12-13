import { useState } from 'react'
import { Pencil, RefreshCw, Save, Undo2 } from 'lucide-react'
import Button from '../ui/Button'
import Spinner from '../ui/Spinner'
import FileTree from './FileTree'
import { isBinary } from '../../lib/paths'
import { useSandbox } from '../../hooks/useSandbox'

export default function CodeViewer() {
  const { state, openFile, refreshFiles, setDraft, discardDraft, saveFile } = useSandbox()
  const { files, activeFile: path, contents, drafts, fileError } = state
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)

  const saved = path ? contents[path] : undefined
  const draft = path ? drafts[path] : undefined
  const dirty = draft !== undefined && draft !== saved
  const text = draft ?? saved
  const lines = (text ?? '').split('\n')

  const save = async () => { setSaving(true); await saveFile(path); setSaving(false) }

  return (
    <div className="flex h-full min-h-0">
      <aside className="flex w-52 shrink-0 flex-col border-r border-white/5 bg-zinc-950">
        <div className="flex h-9 items-center justify-between border-b border-white/5 px-3 text-xs font-medium text-zinc-400">
          Files
          <button onClick={refreshFiles} title="Refresh" className="text-zinc-500 hover:text-zinc-200"><RefreshCw className="size-3.5" /></button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto"><FileTree files={files} active={path} onOpen={(p) => { setEditing(false); openFile(p) }} /></div>
      </aside>

      <section className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-9 shrink-0 items-center gap-2 border-b border-white/5 bg-zinc-950 px-3">
          <span className="truncate font-mono text-xs text-zinc-300">{path || 'No file selected'}{dirty && ' ●'}</span>
          {path && !isBinary(path) && text !== undefined && (
            <div className="ml-auto flex gap-1">
              {editing ? (
                <>
                  <Button variant="ghost" size="sm" disabled={!dirty} onClick={() => discardDraft(path)}><Undo2 className="size-3.5" />Discard</Button>
                  <Button size="sm" disabled={!dirty || saving} onClick={save}>{saving ? <Spinner className="size-3.5" /> : <Save className="size-3.5" />}Save</Button>
                  <Button variant="outline" size="sm" onClick={() => setEditing(false)}>Done</Button>
                </>
              ) : (
                <Button variant="outline" size="sm" onClick={() => { setDraft(path, text); setEditing(true) }}><Pencil className="size-3.5" />Edit</Button>
              )}
            </div>
          )}
        </div>

        <div className="min-h-0 flex-1 overflow-auto bg-zinc-950">
          {!path ? <Empty>Select a file to view its code.</Empty>
            : isBinary(path) ? <Empty>Binary file — not previewable.</Empty>
            : fileError && text === undefined ? <Empty tone="error">{fileError}</Empty>
            : text === undefined ? <Empty><Spinner /></Empty>
            : editing ? (
              <textarea value={draft ?? ''} onChange={(e) => setDraft(path, e.target.value)} spellCheck={false}
                className="block h-full w-full resize-none bg-transparent p-3 font-mono text-xs leading-5 text-zinc-200 outline-none" />
            ) : (
              <pre className="flex min-w-max font-mono text-xs leading-5">
                <code className="select-none border-r border-zinc-800 px-3 py-3 text-right text-zinc-600">{lines.map((_, i) => i + 1).join('\n')}</code>
                <code className="px-3 py-3 text-zinc-200">{text}</code>
              </pre>
            )}
        </div>
      </section>
    </div>
  )
}

function Empty({ children, tone }) {
  return <div className={`flex h-full items-center justify-center p-4 text-sm ${tone === 'error' ? 'text-red-300' : 'text-zinc-500'}`}>{children}</div>
}
