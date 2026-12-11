import { Box, Stack, Text } from '@gr4vy/poutine-react'
import { type PropsWithChildren } from 'react'
import { useCheckout } from './Checkout'

export interface PaymentMethodProps extends PropsWithChildren {
  active?: string
  disabled?: boolean
  id: string
  name: string
  onClick: (id: string, name: string) => void
}

const PaymentMethod = ({
  active,
  children,
  disabled,
  id,
  name,
  onClick,
}: PaymentMethodProps) => {
  return (
    <li
      className={`rounded-sm border-[1px] border-gray-40 px-3.5 py-3 ${active === id ? 'border-gray-90' : ''}`}
    >
      <button
        type="button"
        aria-pressed={active === id}
        disabled={disabled}
        className="w-full cursor-pointer text-left font-bold disabled:cursor-not-allowed disabled:opacity-50"
        onClick={() => onClick(id, name)}
      >
        {name}
        {disabled && ' (not in this sample)'}
      </button>
      {active === id && <Box>{children}</Box>}
    </li>
  )
}

export const PaymentMethods = ({ children }: PropsWithChildren) => {
  const { method, setMethod } = useCheckout()

  const handleOnClick = (id: string, name: string) => {
    setMethod?.({ id, name })
  }

  return (
    <Stack gap={12}>
      <Text as="h3">Payment methods</Text>
      <ul className="space-y-8">
        <PaymentMethod
          id="click-to-pay"
          name="Click to Pay"
          active={method?.id}
          onClick={handleOnClick}
        >
          {children}
        </PaymentMethod>
        {/* Other methods, to show Click to Pay among them. The card form is
            part of the Click to Pay method. */}
        <PaymentMethod
          id="card"
          name="Card"
          disabled
          active={method?.id}
          onClick={handleOnClick}
        />
        <PaymentMethod
          id="paypal"
          name="PayPal"
          disabled
          active={method?.id}
          onClick={handleOnClick}
        />
      </ul>
    </Stack>
  )
}
