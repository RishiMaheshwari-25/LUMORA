import { useState } from 'react'
import { motion } from 'motion/react'
import { Code2, Eye, MessageSquare, TerminalSquare } from 'lucide-react'
import TopBar from './TopBar'
import Splitter from './Splitter'
import ChatPanel from '../chat/ChatPanel'
import PreviewPane from '../preview/PreviewPane'
import CodeViewer from '../code/CodeViewer'
import TerminalPane from '../terminal/TerminalPane'

const clamp = (v, min, max) => Math.min(max, Math.max(min, v))
const TABS = [
  ['chat', 'Chat', MessageSquare],
  ['preview', 'Preview', Eye],
  ['terminal', 'Terminal', TerminalSquare],
]

export default function Workspace() {
  const [chatW, setChatW] = useState(380)
  const [termH, setTermH] = useState(240)
  const [rightTab, setRightTab] = useState('preview') // preview | code
  const [mobile, setMobile] = useState('chat') // chat | preview | terminal (below lg)

  const show = (name) => (mobile === name ? 'flex' : 'hidden') + ' lg:flex'

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }} className="flex h-full flex-col">
      <TopBar />
      <nav className="flex shrink-0 border-b border-zinc-800 lg:hidden">
        {TABS.map(([id, label, Icon]) => (
          <button key={id} onClick={() => setMobile(id)}
            className={`flex flex-1 items-center justify-center gap-1.5 py-2 text-xs ${mobile === id ? 'border-b-2 border-gold-400 text-gold-100' : 'text-zinc-500'}`}>
            <Icon className="size-3.5" />{label}
          </button>
        ))}
      </nav>

      <div className="flex min-h-0 flex-1">
        <div style={{ '--chat-w': `${chatW}px` }} className={`${show('chat')} min-w-0 flex-1 flex-col lg:w-(--chat-w) lg:flex-none`}>
          <ChatPanel />
        </div>
        <div className="hidden lg:flex"><Splitter onDrag={(d) => setChatW((w) => clamp(w + d, 280, 700))} /></div>

        <div className="flex min-w-0 flex-1 flex-col">
          <div className={`${show('preview')} min-h-0 flex-1 flex-col`}>
            <div className="flex h-11 shrink-0 items-center gap-1 border-b border-white/5 bg-zinc-950 px-2">
              {[['preview', 'Preview', Eye], ['code', 'Code', Code2]].map(([id, label, Icon]) => (
                <button key={id} onClick={() => setRightTab(id)}
                  className={`relative flex items-center rounded-full px-3.5 py-1.5 text-xs transition-colors ${rightTab === id ? 'text-gold-100' : 'text-zinc-500 hover:text-zinc-200'}`}>
                  {rightTab === id && <motion.span layoutId="right-tab" transition={{ type: 'spring', stiffness: 420, damping: 34 }} className="absolute inset-0 rounded-full border border-gold-300/25 bg-gold-300/10" />}
                  <span className="relative flex items-center gap-1.5"><Icon className="size-3.5" />{label}</span>
                </button>
              ))}
            </div>
            <div className="min-h-0 flex-1">
              {/* Both stay mounted so the iframe doesn't reload when switching tabs */}
              <div className={rightTab === 'preview' ? 'h-full' : 'hidden'}><PreviewPane /></div>
              <div className={rightTab === 'code' ? 'h-full' : 'hidden'}><CodeViewer /></div>
            </div>
          </div>

          <div className="hidden lg:flex"><Splitter orientation="horizontal" onDrag={(d) => setTermH((h) => clamp(h - d, 120, 600))} /></div>
          <div style={{ '--term-h': `${termH}px` }} className={`${show('terminal')} min-h-0 flex-col max-lg:flex-1 lg:h-(--term-h) lg:shrink-0`}>
            <TerminalPane />
          </div>
        </div>
      </div>
    </motion.div>
  )
}
