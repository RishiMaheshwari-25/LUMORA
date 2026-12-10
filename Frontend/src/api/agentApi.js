import { agentBase } from '../config'
import { request } from './http'
import { toRel } from '../lib/paths'

export async function listFiles(id, opts) {
  const data = await request(`${agentBase(id)}/list-files`, opts)
  return (data.files || []).map(toRel).sort()
}

// -> { 'src/App.jsx': '...content...' }
export async function readFiles(id, files, opts) {
  const q = encodeURIComponent(files.map(toRel).join(','))
  const data = await request(`${agentBase(id)}/read-files?files=${q}`, opts)
  const out = {}
  for (const entry of data.files || []) {
    for (const [path, content] of Object.entries(entry)) out[toRel(path)] = content
  }
  return out
}

export async function updateFiles(id, updates, opts) {
  const body = { updates: updates.map((u) => ({ file: '/' + toRel(u.file), content: u.content })) }
  const data = await request(`${agentBase(id)}/update-files`, { ...opts, method: 'PATCH', body })
  const failed = (data.results || []).flatMap((r) => Object.values(r)).filter((v) => !/success/i.test(v))
  if (failed.length) throw new Error(failed[0])
  return data
}
