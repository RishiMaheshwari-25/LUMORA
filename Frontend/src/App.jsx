import { MotionConfig } from 'motion/react'
import { SandboxProvider } from './context/SandboxContext'
import Studio from './components/studio/Studio'
import Toast from './components/ui/Toast'

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <SandboxProvider>
        <Studio />
        <Toast />
      </SandboxProvider>
    </MotionConfig>
  )
}
