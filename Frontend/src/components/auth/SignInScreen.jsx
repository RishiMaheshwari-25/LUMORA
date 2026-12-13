import { Mark, Wordmark } from '../brand/Brand'
import GoogleButton from './GoogleButton'
import Button from '../ui/Button'
import Spinner from '../ui/Spinner'

// Step one of the flow. `checking` covers the moment before we know if there is a session.
export default function SignInScreen({ checking, error, onRetry }) {
  return (
    <main className="bg-ember flex h-full items-center justify-center p-6">
      {checking ? <Spinner className="size-6 text-muted" /> : (
        <div className="flex w-full max-w-sm flex-col items-center gap-5 rounded-2xl border border-line bg-surface p-8 text-center">
          <Mark className="size-12" />
          <h1><Wordmark className="h-5" /></h1>
          {error ? (
            <>
              <p role="alert" className="text-sm text-muted">{error.message}</p>
              <Button onClick={onRetry}>Try again</Button>
            </>
          ) : (
            <>
              <p className="text-sm text-muted">Sign in to create your project and start building.</p>
              <GoogleButton />
            </>
          )}
        </div>
      )}
    </main>
  )
}
