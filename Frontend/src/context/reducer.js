export const initialState = {
  status: 'idle', // idle | starting | booting | ready | error
  project: null, // { _id, title } - database project; `id` below is the sandbox id
  id: null,
  previewUrl: null,
  error: null,
  bootTries: 0,

  files: [],
  activeFile: null,
  contents: {}, // path -> saved content
  drafts: {}, // path -> unsaved edit
  fileError: null,

  messages: [],
  streaming: false,

  previewKey: 0,
  toast: null,
}

const mapMsg = (state, id, fn) => ({
  ...state,
  messages: state.messages.map((m) => (m.id === id ? fn(m) : m)),
})

function applyEvent(msg, ev) {
  const steps = msg.steps
  const finishLast = (list) => list.map((s, i) => (i === list.length - 1 ? { ...s, done: true } : s))
  const closeAll = (list) => list.map((s) => ({ ...s, done: true }))
  switch (ev.type) {
    case 'list':
    case 'read':
    case 'update':
    case 'create':
      return { ...msg, steps: [...closeAll(steps), { id: steps.length, type: ev.type, files: ev.files, done: false }] }
    case 'done': {
      const idx = steps.map((s) => s.type).lastIndexOf(ev.of)
      if (idx === -1) return { ...msg, steps: finishLast(steps) }
      return { ...msg, steps: steps.map((s, i) => (i === idx ? { ...s, done: true } : s)) }
    }
    default:
      return { ...msg, text: msg.text ? `${msg.text}\n${ev.text}` : ev.text }
  }
}

export function reducer(state, a) {
  switch (a.type) {
    case 'RESET':
      return { ...initialState }
    case 'STARTING':
      return { ...initialState, status: 'starting', project: a.project }
    case 'BOOTING':
      return { ...state, status: 'booting', project: a.project, id: a.id, previewUrl: a.previewUrl, error: null, bootTries: 0 }
    case 'BOOT_TICK':
      return { ...state, bootTries: a.n }
    case 'READY':
      return { ...state, status: 'ready', files: a.files, error: null }
    case 'ERROR':
      return { ...state, status: 'error', error: a.error }

    case 'FILES':
      return { ...state, files: a.files }
    case 'OPEN_FILE':
      return { ...state, activeFile: a.path, fileError: null }
    case 'FILE_LOADED':
      return { ...state, contents: { ...state.contents, [a.path]: a.content }, fileError: null }
    case 'FILE_ERROR':
      return { ...state, fileError: a.error }
    case 'DRAFT':
      return { ...state, drafts: { ...state.drafts, [a.path]: a.content } }
    case 'DISCARD_DRAFT': {
      const drafts = { ...state.drafts }
      delete drafts[a.path]
      return { ...state, drafts }
    }
    case 'FILE_SAVED': {
      const drafts = { ...state.drafts }
      delete drafts[a.path]
      return { ...state, drafts, contents: { ...state.contents, [a.path]: a.content } }
    }

    case 'SEND':
      return {
        ...state,
        streaming: true,
        messages: [
          ...state.messages,
          { id: a.userId, role: 'user', text: a.text, steps: [] },
          { id: a.asstId, role: 'assistant', text: '', steps: [], status: 'streaming' },
        ],
      }
    case 'STREAM_EVENT':
      return mapMsg(state, a.id, (m) => applyEvent(m, a.ev))
    case 'STREAM_END':
      return {
        ...mapMsg(state, a.id, (m) => ({
          ...m,
          status: a.status,
          error: a.error,
          steps: m.steps.map((s) => ({ ...s, done: true })),
        })),
        streaming: false,
      }

    case 'RELOAD_PREVIEW':
      return { ...state, previewKey: state.previewKey + 1 }
    case 'TOAST':
      return { ...state, toast: a.toast }
    default:
      return state
  }
}
