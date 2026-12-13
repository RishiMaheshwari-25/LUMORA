import { config } from '../config'
import { request } from './http'

// All three routes need the auth cookie; without it they fail with err.status === 401.
export async function listProjects(opts) {
  const data = await request(`${config.sandboxApi}/project`, opts)
  return data?.projects || []
}

export async function createProject(title) {
  const data = await request(`${config.sandboxApi}/project`, { method: 'POST', body: { title } })
  if (!data?.project?._id) throw new Error(data?.message || 'Project API returned no project')
  return data.project
}

export function startSandbox(projectId) {
  return request(`${config.sandboxApi}/start`, { method: 'POST', body: { projectId }, timeout: 60000 })
}
