// Turns the AI service's plain-text stream lines into structured events.
//   "Listing files in project directory.."      -> list
//   "Reading files.../src/a.jsx,/src/b.jsx"     -> read   (files[])
//   "Updating files.../src/a.jsx"               -> update (files[])
//   "Creating files.../src/c.jsx"               -> create (files[])
//   "Files listed / read / updated successfully" -> done markers
export function parseAgentEvent(raw) {
  const text = String(raw).trim()
  const withFiles = (type, rest) => ({ type, files: rest.split(',').map((f) => f.trim()).filter(Boolean) })

  let m
  if (/^Listing files/i.test(text)) return { type: 'list', files: [] }
  if ((m = /^Reading files\.*\s*(.*)$/is.exec(text))) return withFiles('read', m[1])
  if ((m = /^Updating files\.*\s*(.*)$/is.exec(text))) return withFiles('update', m[1])
  if ((m = /^Creating files\.*\s*(.*)$/is.exec(text))) return withFiles('create', m[1])
  if (/^Files listed successfully/i.test(text)) return { type: 'done', of: 'list' }
  if (/^Files? read successfully/i.test(text)) return { type: 'done', of: 'read' }
  if (/^Files? (updated|created) successfully/i.test(text)) return { type: 'done', of: /updated/i.test(text) ? 'update' : 'create', changed: true }
  return { type: 'text', text }
}
