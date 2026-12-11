/* eslint-disable react-refresh/only-export-components */
import { Stack } from '@gr4vy/poutine-react'
import { useNavigate } from '@tanstack/react-router'
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type PropsWithChildren,
} from 'react'
import {
  createCheckoutSession,
  type CheckoutSession,
  type Transaction,
  type TransactionError,
} from '@/utils'
import { ErrorAlert } from './ErrorAlert'
import { OrderSummary } from './OrderSummary'
import { TopBar } from './TopBar'
import type { UserFormState } from './User'

export type CheckoutType = 'inline' | 'overlay' | 'action-sheet'

export type CheckoutMethod = {
  id: string
  name: string
}

export const CheckoutContext = createContext<
  Partial<{
    method: CheckoutMethod
    setMethod: (method?: CheckoutMethod) => void
    setUser: (formState: UserFormState) => void
    user: UserFormState
    type: CheckoutType
    sessionId: CheckoutSession['id']
    isPending: boolean
    setIsPending: (isPending: boolean) => void
    canSubmit: boolean
    setCanSubmit: (canSubmit: boolean) => void
    isSubmitBtnHidden: boolean
    setIsSubmitBtnHidden: (isSubmitBtnHidden: boolean) => void
    clickToPayMethod: string
    setClickToPayMethod: (method: string) => void
    error: Error
    setError: (error: Error) => void
    transactionCallback: (transaction: Transaction | TransactionError) => void
    transactionErrorCallback: (error: Error) => void
  }>
>({})

export interface CheckoutProviderProps extends PropsWithChildren {
  type: CheckoutType
}

const SUCCEEDED = ['authorization_succeeded', 'capture_succeeded']

export const CheckoutProvider = ({ children, type }: CheckoutProviderProps) => {
  const navigate = useNavigate()
  const [method, setMethod] = useState<CheckoutMethod | undefined>()
  const [user, setUser] = useState<UserFormState>()
  const [sessionId, setSessionId] = useState<string>()
  const [isPending, setIsPending] = useState(false)
  const [canSubmit, setCanSubmit] = useState(false)
  const [isSubmitBtnHidden, setIsSubmitBtnHidden] = useState(true)
  const [clickToPayMethod, setClickToPayMethod] = useState('')
  const [error, setError] = useState<Error>()

  const transactionCallback = (transaction: Transaction | TransactionError) => {
    setCanSubmit?.(false)
    if ('id' in transaction && SUCCEEDED.includes(transaction.status)) {
      navigate({
        to: '/success',
        state: { user, type, transaction },
      })
    } else if ('id' in transaction) {
      // Declined, or not finished: show the status, not "thank you".
      navigate({
        to: '/failure',
        state: {
          type,
          transaction: {
            status: transaction.status,
            message: `Transaction ${transaction.id}`,
          },
        },
      })
    } else {
      navigate({ to: '/failure', state: { type, transaction } })
    }
  }

  const transactionErrorCallback = (error: Error) => {
    navigate({
      to: '/failure',
      state: {
        type,
        transaction: { status: '500', message: error.message },
      },
    })
  }

  useEffect(() => {
    createCheckoutSession()
      .then((checkoutSession) => setSessionId(checkoutSession?.id))
      .catch(setError)
  }, [])

  return (
    <CheckoutContext.Provider
      value={{
        method,
        setMethod,
        user,
        setUser,
        type,
        sessionId,
        isPending,
        setIsPending,
        canSubmit,
        setCanSubmit,
        isSubmitBtnHidden,
        setIsSubmitBtnHidden,
        clickToPayMethod,
        setClickToPayMethod,
        error,
        setError,
        transactionCallback,
        transactionErrorCallback,
      }}
    >
      <Stack padding={24} gap={32}>
        <TopBar title="Checkout" hasBackButton />
        {error && <ErrorAlert error={error} />}
        <OrderSummary />
        {children}
      </Stack>
    </CheckoutContext.Provider>
  )
}

export const useCheckout = () => {
  return useContext(CheckoutContext)
}

export const Checkout = ({ children, type }: CheckoutProviderProps) => {
  return <CheckoutProvider type={type}>{children}</CheckoutProvider>
}
