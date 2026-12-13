import { MotionConfig } from 'motion/react'
import { SandboxProvider } from './context/SandboxContext'
import { useSandbox } from './hooks/useSandbox'
import StartScreen from './components/landing/StartScreen'
import BootProgress from './components/landing/BootProgress'
import Workspace from './components/layout/Workspace'
import Toast from './components/ui/Toast'

function Screen() {
  const { state } = useSandbox()
  switch (state.status) {
    case 'ready':
      return <Workspace />
    case 'booting':
      return <BootProgress />
    case 'error':
      return <BootProgress />
    default:
      return <StartScreen />
  }
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <SandboxProvider>
        <Screen />
        <Toast />
      </SandboxProvider>
    </MotionConfig>
  )
}
