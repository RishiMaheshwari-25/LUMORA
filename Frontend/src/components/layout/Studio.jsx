import { useRef, useState } from 'react'
import Sidebar from './Sidebar'
import TopBar from './TopBar'
import Splitter from './Splitter'
import ChatPanel from '../chat/ChatPanel'
import PreviewPane from '../preview/PreviewPane'
import PreviewStatus from '../preview/PreviewStatus'
import CodeViewer from '../code/CodeViewer'
import TerminalPane from '../terminal/TerminalPane'
import { useLayout } from '../../hooks/useLayout'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { useProjects } from '../../hooks/useProjects'
import { useSandbox } from '../../hooks/useSandbox'

const card = 'min-h-0 min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-surface'
const TABS = ['chat', 'preview', 'code', 'terminal']

export default function Studio() {
  const { state } = useSandbox()
  const { layout, resize, restore } = useLayout()
  const projects = useProjects()
  const wide = useMediaQuery('(min-width: 1024px)')
  const [tab, setTab] = useState('chat') // small screens show one panel at a time
  const [drawer, setDrawer] = useState(false)

  const chatRef = useRef(null)
  const rowRef = useRef(null)
  const previewRef = useRef(null)
  const terminalRef = useRef(null)

  const ready = state.status === 'ready'
  const show = (name) => (wide ? layout.panels[name] : tab === name)
  const row = show('preview') || show('code')
  const stage = row || show('terminal')
  const display = (name) => (show(name) ? 'flex' : 'hidden')

  return (
    <div className="flex h-full">
      {wide ? (
        <Sidebar projects={projects} collapsed={!layout.panels.sidebar} />
      ) : drawer && (
        <div className="fixed inset-0 z-40 flex bg-black/60" onClick={() => setDrawer(false)}>
          <div className="flex bg-canvas" onClick={(e) => e.stopPropagation()}>
            <Sidebar projects={projects} onNavigate={() => setDrawer(false)} />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar wide={wide} onMenu={() => setDrawer(true)} />
        {!wide && (
          <nav className="flex shrink-0 gap-1 px-2 pb-2">
            {TABS.map((name) => (
              <button key={name} type="button" onClick={() => setTab(name)}
                className={`flex-1 rounded-lg py-1.5 text-xs font-medium capitalize ${tab === name ? 'bg-raised text-ink' : 'text-muted'}`}>
                {name}
              </button>
            ))}
          </nav>
        )}

        <main className="flex min-h-0 flex-1 px-2 pb-2">
          <section ref={chatRef} aria-label="Chat" className={`${card} ${display('chat')}`}
            style={wide && stage ? { flex: `0 1 ${layout.chat}px`, minWidth: 280 } : { flex: '1 1 0' }}>
            <ChatPanel projects={projects} />
          </section>
          {wide && show('chat') && stage && (
            <Splitter target={chatRef} label="Resize chat" onResize={(px) => resize('chat', px)} onReset={() => restore('chat')} />
          )}

          <div className={`${stage ? 'flex' : 'hidden'} min-h-0 min-w-0 flex-1 flex-col`}>
            <div ref={rowRef} className={`${row ? 'flex' : 'hidden'} min-h-0 flex-1`}>
              <section ref={previewRef} aria-label="Preview" className={`${card} ${display('preview')}`}
                style={{ flex: `${layout.split} 1 0` }}>
                {ready ? <PreviewPane key={state.id} /> : <PreviewStatus />}
              </section>
              {wide && show('preview') && show('code') && (
                <Splitter target={previewRef} label="Resize preview and code"
                  onResize={(px) => resize('split', px / rowRef.current.getBoundingClientRect().width)}
                  onReset={() => restore('split')} />
              )}
              <section aria-label="Code" className={`${card} ${display('code')}`} style={{ flex: `${1 - layout.split} 1 0` }}>
                <CodeViewer key={state.id || 'none'} />
              </section>
            </div>

            {wide && row && show('terminal') && (
              <Splitter target={terminalRef} axis="y" direction={-1} label="Resize terminal"
                onResize={(px) => resize('terminal', px)} onReset={() => restore('terminal')} />
            )}
            <section ref={terminalRef} aria-label="Terminal" className={`${card} ${display('terminal')}`}
              style={wide && row ? { height: layout.terminal, maxHeight: '65%', flexShrink: 0 } : { flex: '1 1 0' }}>
              <TerminalPane key={ready ? state.id : 'none'} />
            </section>
          </div>
        </main>
      </div>
    </div>
  )
}
