import { useContext } from 'react'
import { SandboxContext } from '../context/context'

export function useSandbox() {
  const ctx = useContext(SandboxContext)
  if (!ctx) throw new Error('useSandbox must be used inside <SandboxProvider>')
  return ctx
}
