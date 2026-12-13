// Ask before leaving a project that has unsaved edits.
export function confirmDiscard({ drafts, contents }) {
  const dirty = Object.keys(drafts).filter((path) => drafts[path] !== contents[path])
  return !dirty.length || window.confirm(`Discard unsaved changes in ${dirty.join(', ')}?`)
}
