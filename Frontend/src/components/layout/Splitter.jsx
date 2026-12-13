// Draggable divider. orientation 'vertical' = a vertical bar that resizes widths.
export default function Splitter({ orientation = 'vertical', onDrag }) {
  const horizontal = orientation === 'horizontal'
  const onPointerDown = (e) => {
    e.preventDefault()
    const el = e.currentTarget
    el.setPointerCapture(e.pointerId)
    let last = horizontal ? e.clientY : e.clientX
    const move = (ev) => {
      const cur = horizontal ? ev.clientY : ev.clientX
      onDrag(cur - last)
      last = cur
    }
    const up = () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
  }
  return (
    <div
      onPointerDown={onPointerDown}
      role="separator"
      className={`shrink-0 touch-none bg-white/5 transition hover:bg-gold-400/70 active:bg-gold-300 ${horizontal ? 'h-1 cursor-row-resize' : 'w-1 cursor-col-resize'}`}
    />
  )
}
