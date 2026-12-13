import { useRef, useState } from 'react'
import Sidebar from './Sidebar'
import TopBar from './TopBar'
import Splitter from '../layout/Splitter'
import HomePanel from '../home/HomePanel'
import ChatPanel from '../chat/ChatPanel'
import CodePanel from '../code/CodePanel'
import PreviewPanel from '../preview/PreviewPanel'
import TerminalPanel from '../terminal/TerminalPanel'
import SignInScreen from '../auth/SignInScreen'
import { useLayout } from '../../hooks/useLayout'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { useProjects } from '../../hooks/useProjects'
import { useSandbox } from '../../hooks/useSandbox'

// The single app screen. Panels are hidden with CSS, never unmounted, so the
// preview iframe and terminal session survive hide / show and resizing.
export default function Studio() {
  const { state, start, reset } = useSandbox()
  const { layout, resize, restore, toggle, reset: resetLayout } = useLayout()
  const compact = useMediaQuery('(max-width: 1023px)')
  const [tab, setTab] = useState('chat')
  const projects = useProjects()
  const row = useRef(null)

  const ready = state.status === 'ready'
  // Code, preview and terminal appear only once a sandbox is being created
  const hasSandbox = ['starting', 'booting', 'ready'].includes(state.status)
  const chosen = compact
    ? Object.fromEntries(Object.keys(layout.open).map((k) => [k, k === tab]))
    : layout.open
  const open = hasSandbox ? chosen : { ...chosen, code: false, preview: false, terminal: false }
  const topRow = open.code || open.preview
  const work = topRow || open.terminal
  const chatKey = ready ? 'chatW' : 'homeW'

  const hide = (panel) => (compact ? undefined : () => toggle(panel))
  const show = (panel) => (open[panel] ? 'flex' : 'hidden')

  const confirmLeave = () => {
    const dirty = Object.entries(state.drafts).some(([path, text]) => text !== state.contents[path])
    return !dirty || window.confirm('You have unsaved code changes. Discard them?')
  }
  const newProject = () => { if (confirmLeave()) { reset(); setTab('chat') } }
  const openProject = (p) => {
    if (state.project?._id === p._id && state.status !== 'error') return setTab('chat')
    if (confirmLeave()) { start(p); setTab('chat') }
  }

  const chatProps = {
    onHide: hide('chat'),
    layout, resize, restore,
    className: `${show('chat')} ${compact || !work ? 'flex-1' : 'shrink'}`,
    style: compact || !work ? undefined : { width: layout[chatKey] },
  }

  // Sign in first; the title step and workspace exist only for a signed-in user
  if (projects.authed !== true) {
    return <SignInScreen checking={projects.authed === null && !projects.error} error={projects.authed === null ? projects.error : null} onRetry={projects.reload} />
  }

  return (
    <div className="flex h-full flex-col">
      <TopBar compact={compact} tab={tab} onTab={setTab} open={layout.open} onToggle={toggle} onResetLayout={resetLayout} hasSandbox={hasSandbox} />

      <main className="flex min-h-0 flex-1 px-2 pb-2">
        <Sidebar projects={projects} onNew={newProject} onOpen={openProject} onHide={hide('sidebar')}
          className={`${show('sidebar')} ${compact ? 'flex-1' : 'shrink-0'}`}
          style={compact ? undefined : { width: layout.sidebarW }} />
        {!compact && open.sidebar && <Splitter label="Resize sidebar" onDrag={(d) => resize('sidebarW', d)} onReset={() => restore('sidebarW')} />}

        {ready ? <ChatPanel key={state.id} {...chatProps} /> : <HomePanel projects={projects} onHide={chatProps.onHide} className={chatProps.className} style={chatProps.style} />}
        {!compact && open.chat && work && <Splitter label="Resize chat" onDrag={(d) => resize(chatKey, d)} onReset={() => restore(chatKey)} />}

        <div className={`${work ? 'flex' : 'hidden'} min-h-0 min-w-0 flex-1 flex-col ${compact ? '' : 'basis-80'}`}>
          <div ref={row} className={`${topRow ? 'flex' : 'hidden'} min-h-0 flex-1`}>
            <CodePanel key={`code-${state.id}`} layout={layout} resize={resize} restore={restore} onHide={hide('code')}
              className={`${show('code')} ${open.preview ? 'shrink-0' : 'flex-1'}`}
              style={open.preview && open.code ? { width: `${layout.split * 100}%` } : undefined} />
            {open.code && open.preview && (
              <Splitter label="Resize code and preview" onReset={() => restore('split')}
                onDrag={(d) => resize('split', d / row.current.offsetWidth)} />
            )}
            <PreviewPanel key={`preview-${state.id}`} onHide={hide('preview')} className={`${show('preview')} flex-1`} />
          </div>

          {!compact && topRow && open.terminal && <Splitter orientation="horizontal" label="Resize terminal" onDrag={(d) => resize('termH', -d)} onReset={() => restore('termH')} />}
          <TerminalPanel onHide={hide('terminal')}
            className={`${show('terminal')} ${compact || !topRow ? 'flex-1' : 'max-h-[75%] shrink-0'}`}
            style={compact || !topRow ? undefined : { height: layout.termH }} />
        </div>

        {!compact && !open.chat && !work && (
          <p className="m-auto text-sm text-faint">All panels are hidden. Turn one back on from the bar above.</p>
        )}
      </main>
    </div>
  )
}
