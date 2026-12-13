import { useEffect, useState } from 'react'
import { Monitor, Smartphone, Tablet } from 'lucide-react'
import Spinner from '../ui/Spinner'
import { useSandbox } from '../../hooks/useSandbox'

const DEVICES = [
  { id: 'desktop', icon: Monitor, width: '100%' },
  { id: 'tablet', icon: Tablet, width: '768px' },
  { id: 'mobile', icon: Smartphone, width: '390px' },
]

export default function PreviewPane() {
  const { state, reloadPreview } = useSandbox()
  const [device, setDevice] = useState('desktop')
  const [loaded, setLoaded] = useState(false)
  const width = DEVICES.find((d) => d.id === device).width

  // The dev server inside a fresh pod may still be warming up: reload once shortly after mount.
  useEffect(() => {
    const t = setTimeout(reloadPreview, 5000)
    return () => clearTimeout(t)
  }, [reloadPreview])

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-9 shrink-0 items-center gap-2 border-b border-white/5 bg-zinc-950 px-3">
        <div className="truncate rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[11px] text-zinc-400">{state.previewUrl}</div>
        <div className="ml-auto flex">
          {DEVICES.map(({ id, icon: Icon }) => (
            <button key={id} onClick={() => setDevice(id)} title={id}
              className={`rounded p-1.5 ${device === id ? 'bg-gold-300/10 text-gold-200' : 'text-zinc-500 hover:text-zinc-200'}`}>
              <Icon className="size-4" />
            </button>
          ))}
        </div>
      </div>
      <div className={`relative flex min-h-0 flex-1 justify-center overflow-auto bg-zinc-900 ${device === 'desktop' ? '' : 'p-3'}`}>
        {!loaded && (
          <div className="absolute inset-0 z-10 flex items-center justify-center gap-2 bg-zinc-950 text-sm text-zinc-400">
            <Spinner className="size-4 text-gold-300" /> Loading preview…
          </div>
        )}
        <iframe
          key={state.previewKey}
          src={state.previewUrl}
          title="Sandbox preview"
          onLoad={() => setLoaded(true)}
          style={{ width }}
          className={`h-full max-w-full border-0 bg-white transition-[width] duration-500 ${device === 'desktop' ? '' : 'rounded-2xl shadow-[0_0_0_1px_rgb(255_255_255/0.12),0_30px_60px_-20px_black]'}`}
        />
      </div>
    </div>
  )
}
