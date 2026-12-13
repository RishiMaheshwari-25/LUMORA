import { useCallback, useEffect, useState } from 'react'

const KEY = 'lumora.layout.v1'

export const LIMITS = {
  sidebarW: [190, 400],
  homeW: [340, 900],
  chatW: [280, 800],
  split: [0.2, 0.8], // code share of the code + preview row
  termH: [110, 640],
  composerH: [60, 420],
  treeW: [110, 380],
}

const DEFAULTS = {
  sidebarW: 232, homeW: 500, chatW: 380, split: 0.5, termH: 220, composerH: 76, treeW: 156,
  open: { sidebar: true, chat: true, code: true, preview: true, terminal: true },
}

const clamp = (v, [min, max]) => Math.min(max, Math.max(min, v))

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    return { ...DEFAULTS, ...saved, open: { ...DEFAULTS.open, ...saved?.open } }
  } catch {
    return DEFAULTS
  }
}

// Panel sizes and visibility, remembered between visits.
export function useLayout() {
  const [layout, setLayout] = useState(load)

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(layout)) } catch { /* storage unavailable */ }
  }, [layout])

  const resize = useCallback((key, delta) => setLayout((l) => ({ ...l, [key]: clamp(l[key] + delta, LIMITS[key]) })), [])
  const restore = useCallback((key) => setLayout((l) => ({ ...l, [key]: DEFAULTS[key] })), [])
  const toggle = useCallback((panel) => setLayout((l) => ({ ...l, open: { ...l.open, [panel]: !l.open[panel] } })), [])
  const reset = useCallback(() => setLayout(DEFAULTS), [])

  return { layout, resize, restore, toggle, reset }
}
