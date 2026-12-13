import { useState } from 'react'
import { Code2, Files, Pencil, RefreshCw, Save, Undo2 } from 'lucide-react'
import Button from '../ui/Button'
import Spinner from '../ui/Spinner'
import Panel from '../layout/Panel'
import Empty from '../layout/Empty'
import Splitter from '../layout/Splitter'
import FileTree from './FileTree'
import { isBinary } from '../../lib/paths'
import { useSandbox } from '../../hooks/useSandbox'

export default function CodePanel({ layout, resize, restore, onHide, className, style }) {
  const { state, openFile, refreshFiles, setDraft, discardDraft, saveFile } = useSandbox()
  const ready = state.status === 'ready'
  const { files, activeFile: path, contents, drafts, fileError } = state
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [tree, setTree] = useState(true)

  const saved = path ? contents[path] : undefined
  const draft = path ? drafts[path] : undefined
  const dirty = draft !== undefined && draft !== saved
  const text = draft ?? saved
  const lines = (text ?? '').split('\n')

  const save = async () => { setSaving(true); await saveFile(path); setSaving(false) }

  const actions = ready && (
    <>
      {path && !isBinary(path) && text !== undefined && (editing ? (
        <>
          <Button variant="ghost" size="icon" disabled={!dirty} onClick={() => discardDraft(path)} title="Discard changes" aria-label="Discard changes"><Undo2 className="size-3.5" /></Button>
          <Button size="sm" disabled={!dirty || saving} onClick={save}>{saving ? <Spinner className="size-3.5" /> : <Save className="size-3.5" />}Save</Button>
          <Button variant="outline" size="sm" onClick={() => setEditing(false)}>Done</Button>
        </>
      ) : (
        <Button variant="ghost" size="sm" onClick={() => { setDraft(path, text); setEditing(true) }}><Pencil className="size-3.5" />Edit</Button>
      ))}
      <Button variant="ghost" size="icon" onClick={() => setTree((v) => !v)} aria-pressed={tree} title={tree ? 'Hide file list' : 'Show file list'} aria-label="Toggle file list"><Files className="size-3.5" /></Button>
      <Button variant="ghost" size="icon" onClick={refreshFiles} title="Refresh files" aria-label="Refresh files"><RefreshCw className="size-3.5" /></Button>
    </>
  )

  return (
    <Panel title="Code" icon={Code2} onHide={onHide} actions={actions} className={className} style={style}
      meta={path && <span className="truncate font-mono text-xs text-muted" title={path}>{path}{dirty && ' ●'}</span>}>
      {!ready ? (
        <Empty title="Creating your sandbox"><Spinner className="mx-auto mb-2 size-4 text-accent" />Your project files load from the pod as soon as it is ready.</Empty>
      ) : (
        <div className="flex h-full min-h-0">
          {tree && (
            <>
              <aside style={{ width: layout.treeW }} className="max-w-[60%] shrink-0 overflow-y-auto">
                <FileTree files={files} active={path} onOpen={(p) => { setEditing(false); openFile(p) }} />
              </aside>
              <div className="flex border-l border-line">
                <Splitter label="Resize file list" onDrag={(d) => resize('treeW', d)} onReset={() => restore('treeW')} />
              </div>
            </>
          )}
          <div className="min-w-0 flex-1 overflow-auto bg-canvas">
            {!path ? <Empty>Select a file to view its code.</Empty>
              : isBinary(path) ? <Empty>Binary file, no preview.</Empty>
              : fileError && text === undefined ? <Empty tone="error">{fileError}</Empty>
              : text === undefined ? <Empty><Spinner /></Empty>
              : editing ? (
                <textarea value={draft ?? ''} onChange={(e) => setDraft(path, e.target.value)} spellCheck={false} aria-label={`Edit ${path}`}
                  className="block h-full w-full resize-none bg-transparent p-3 font-mono text-xs leading-5 outline-none" />
              ) : (
                <pre className="flex min-w-max font-mono text-xs leading-5">
                  <code className="border-r border-line px-3 py-3 text-right text-faint select-none">{lines.map((_, i) => i + 1).join('\n')}</code>
                  <code className="px-3 py-3">{text}</code>
                </pre>
              )}
          </div>
        </div>
      )}
    </Panel>
  )
}
