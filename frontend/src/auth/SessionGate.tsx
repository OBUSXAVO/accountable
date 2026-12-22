import { useQueryClient } from '@tanstack/react-query'
import { Fragment, useEffect, useState, type ReactNode } from 'react'
import { connectSession } from '../api/client'
import { LoadError, Loading } from '../components/Layout'
import { SignInPage } from '../pages/SignInPage'
import { accessToken, getAuth, leftOnPurpose, signOut } from './session'

type State =
  { step: 'loading' } | { step: 'failed' } | { step: 'out'; expired: boolean } | { step: 'in'; userId: string }

/** Shows the app to someone signed in, and the sign-in screen to anyone else, whatever the address. */
export function SessionGate({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>({ step: 'loading' })
  const client = useQueryClient()

  useEffect(() => {
    let active = true
    let stop = () => {}
    let userId: string | null = null
    let expired = false

    const follow = async () => {
      const auth = await getAuth()
      if (!active) return
      connectSession({
        token: accessToken,
        rejected: () => void signOut(),
      })
      const { data } = auth.onAuthStateChange((event, session) => {
        const next = session?.user.id ?? null
        // Nothing that one person loaded stays in memory for the next one.
        if (next !== userId) client.clear()
        userId = next
        if (next) expired = false
        else if (event === 'SIGNED_OUT') expired = !leftOnPurpose()
        setState(next ? { step: 'in', userId: next } : { step: 'out', expired })
      })
      stop = () => data.subscription.unsubscribe()
    }
    follow().catch(() => active && setState({ step: 'failed' }))

    return () => {
      active = false
      stop()
      connectSession(null)
    }
  }, [client])

  if (state.step === 'loading') return <Loading />
  if (state.step === 'failed') return <LoadError />
  if (state.step === 'out') return <SignInPage expired={state.expired} />
  return <Fragment key={state.userId}>{children}</Fragment>
}
