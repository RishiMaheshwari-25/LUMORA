import { useCallback, useMemo } from 'react'
import { DEFAULT_LAYOUT, LayoutContext, LIMITS } from './layout'
import { useStored } from '../hooks/useStored'

export function LayoutProvider({ children }) {
  const [saved, setSaved] = useStored('lumora.layout', DEFAULT_LAYOUT)

  const resize = useCallback((key, value) => {
    const [min, max] = LIMITS[key]
    setSaved((l) => ({ ...l, [key]: Math.min(max, Math.max(min, value)) }))
  }, [setSaved])
  const restore = useCallback((key) => setSaved((l) => ({ ...l, [key]: DEFAULT_LAYOUT[key] })), [setSaved])
  const toggle = useCallback((panel) =>
    setSaved((l) => {
      const panels = { ...DEFAULT_LAYOUT.panels, ...l.panels }
      return { ...l, panels: { ...panels, [panel]: !panels[panel] } }
    }), [setSaved])
  const resetAll = useCallback(() => setSaved(DEFAULT_LAYOUT), [setSaved])

  const value = useMemo(() => ({
    layout: { ...DEFAULT_LAYOUT, ...saved, panels: { ...DEFAULT_LAYOUT.panels, ...saved.panels } },
    resize, restore, toggle, resetAll,
  }), [saved, resize, restore, toggle, resetAll])

  return <LayoutContext.Provider value={value}>{children}</LayoutContext.Provider>
}
