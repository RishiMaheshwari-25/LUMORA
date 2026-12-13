import { useEffect, useState } from 'react'
import { ExternalLink, Eye, Monitor, RefreshCw, Smartphone, Tablet } from 'lucide-react'
import Button from '../ui/Button'
import Spinner from '../ui/Spinner'
import Panel from '../layout/Panel'
import Empty from '../layout/Empty'
import { useSandbox } from '../../hooks/useSandbox'

const DEVICES = [
  { id: 'desktop', icon: Monitor, width: '100%' },
  { id: 'tablet', icon: Tablet, width: '768px' },
  { id: 'mobile', icon: Smartphone, width: '390px' },
]

export default function PreviewPanel({ onHide, className, style }) {
  const { state, reloadPreview } = useSandbox()
  const [device, setDevice] = useState('desktop')
  const [loadedUrl, setLoadedUrl] = useState(null)
  const ready = state.status === 'ready'
  const url = state.previewUrl
  const loaded = loadedUrl === url
  const width = DEVICES.find((d) => d.id === device).width

  // The dev server inside a fresh pod may still be warming up: reload once shortly after it is ready.
  useEffect(() => {
    if (!ready) return
    const t = setTimeout(reloadPreview, 5000)
    return () => clearTimeout(t)
  }, [ready, reloadPreview])

  const actions = ready && (
    <>
      {DEVICES.map(({ id, icon: Icon }) => (
        <Button key={id} variant="ghost" size="icon" onClick={() => setDevice(id)} title={`${id} width`} aria-label={`${id} width`} aria-pressed={device === id}
          className={device === id ? 'bg-hover text-ink' : ''}><Icon className="size-3.5" /></Button>
      ))}
      <span className="mx-1 h-4 w-px bg-line" />
      <Button variant="ghost" size="icon" onClick={reloadPreview} title="Reload preview" aria-label="Reload preview"><RefreshCw className="size-3.5" /></Button>
      <a href={url} target="_blank" rel="noreferrer" title="Open in new tab" aria-label="Open in new tab"
        className="flex size-7 items-center justify-center rounded-lg text-muted hover:bg-hover hover:text-ink"><ExternalLink className="size-3.5" /></a>
    </>
  )

  return (
    <Panel title="Preview" icon={Eye} onHide={onHide} actions={actions} className={className} style={style}
      meta={ready && <span className="truncate font-mono text-[11px] text-faint" title={url}>{url}</span>}>
      {!ready ? (
        <Empty title="Creating your sandbox"><Spinner className="mx-auto mb-2 size-4 text-accent" />The live preview of your app opens when the pod is ready.</Empty>
      ) : (
        <div className={`relative flex h-full justify-center overflow-auto bg-canvas ${device === 'desktop' ? '' : 'p-3'}`}>
          {!loaded && (
            <div className="absolute inset-0 z-10 flex items-center justify-center gap-2 bg-surface text-sm text-muted">
              <Spinner className="size-4 text-accent" />Loading preview…
            </div>
          )}
          <iframe key={`${url}-${state.previewKey}`} src={url} title="Sandbox preview" onLoad={() => setLoadedUrl(url)} style={{ width }}
            className={`h-full max-w-full border-0 bg-white ${device === 'desktop' ? '' : 'rounded-xl ring-1 ring-line'}`} />
        </div>
      )}
    </Panel>
  )
}
