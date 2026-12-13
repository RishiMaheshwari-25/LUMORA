import { createContext } from 'react'

export const LayoutContext = createContext(null)

export const DEFAULT_LAYOUT = {
  sidebar: 244,
  chat: 430,
  split: 0.54, // share of the preview/code row taken by the preview
  terminal: 210,
  files: 170,
  prompt: 128,
  panels: { sidebar: true, chat: true, preview: true, code: true, terminal: true },
}

export const LIMITS = {
  sidebar: [200, 420],
  chat: [300, 760],
  split: [0.2, 0.8],
  terminal: [96, 640],
  files: [120, 360],
  prompt: [96, 440],
}
