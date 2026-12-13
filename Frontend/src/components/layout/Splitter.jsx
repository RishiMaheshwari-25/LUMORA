// Drag handle between panels. orientation 'vertical' = an upright bar that resizes widths.
// Arrow keys resize too; double-click restores the default size.
export default function Splitter({ orientation = 'vertical', label, onDrag, onReset }) {
  const horizontal = orientation === 'horizontal'

  const onPointerDown = (e) => {
    if (e.button !== 0) return
    e.preventDefault()
    const el = e.currentTarget
    el.setPointerCapture(e.pointerId)
    document.body.classList.add('is-resizing')
    let last = horizontal ? e.clientY : e.clientX
    const move = (ev) => {
      const cur = horizontal ? ev.clientY : ev.clientX
      onDrag(cur - last)
      last = cur
    }
    const end = () => {
      document.body.classList.remove('is-resizing')
      el.removeEventListener('pointermove', move)
      el.removeEventListener('lostpointercapture', end)
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('lostpointercapture', end)
  }

  const onKeyDown = (e) => {
    const step = { [horizontal ? 'ArrowUp' : 'ArrowLeft']: -24, [horizontal ? 'ArrowDown' : 'ArrowRight']: 24 }[e.key]
    if (!step) return
    e.preventDefault()
    onDrag(step)
  }

  return (
    <div role="separator" tabIndex={0} aria-orientation={orientation} aria-label={label} title={`${label} (double-click to reset)`}
      onPointerDown={onPointerDown} onKeyDown={onKeyDown} onDoubleClick={onReset}
      className={`group flex shrink-0 touch-none items-center justify-center ${horizontal ? 'h-2 w-full cursor-row-resize' : 'w-2 cursor-col-resize self-stretch'}`}>
      <span className={`rounded-full bg-line transition-colors group-hover:bg-accent group-active:bg-accent ${horizontal ? 'h-[3px] w-10' : 'h-10 w-[3px]'}`} />
    </div>
  )
}
