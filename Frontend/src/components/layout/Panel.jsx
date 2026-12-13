import { X } from 'lucide-react'
import Button from '../ui/Button'

export default function Panel({ title, icon: Icon, meta, actions, onHide, className = '', style, children }) {
  return (
    <section aria-label={title} style={style} className={`flex min-h-0 min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-surface ${className}`}>
      <header className="flex h-10 shrink-0 items-center gap-2 border-b border-line pr-1.5 pl-3">
        <Icon className="size-3.5 shrink-0 text-faint" />
        <h2 className="text-[13px] font-medium">{title}</h2>
        <div className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden">{meta}</div>
        <div className="flex shrink-0 items-center gap-0.5">
          {actions}
          {onHide && <Button variant="ghost" size="icon" onClick={onHide} title={`Hide ${title}`} aria-label={`Hide ${title}`}><X className="size-3.5" /></Button>}
        </div>
      </header>
      <div className="min-h-0 flex-1">{children}</div>
    </section>
  )
}
