import { config } from '../config'
import { request } from './http'

export function startSandbox() {
  return request(`${config.sandboxApi}/start`, { method: 'POST', timeout: 60000 })
}
