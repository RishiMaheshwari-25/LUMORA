export default function Empty({ icon: Icon, title, children, tone }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-1.5 overflow-auto p-4 text-center">
      {Icon && <Icon className="mb-1 size-5 text-faint" />}
      {title && <p className="text-sm font-medium text-muted">{title}</p>}
      {children && <div className={`max-w-64 text-xs text-pretty ${tone === 'error' ? 'text-red-300' : 'text-faint'}`}>{children}</div>}
    </div>
  )
}
