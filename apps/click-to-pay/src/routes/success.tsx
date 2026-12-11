import {
  Box,
  Button,
  Divider,
  Stack,
  Text,
  type ButtonProps,
} from '@gr4vy/poutine-react'
import {
  createFileRoute,
  createLink,
  useRouterState,
  type LinkProps,
} from '@tanstack/react-router'
import {
  TopBar,
  type CheckoutMethod,
  type CheckoutType,
  type UserFormState,
} from '@/components'
import type { Transaction, TransactionError } from '@/utils'

declare module '@tanstack/react-router' {
  interface HistoryState {
    method?: CheckoutMethod
    user?: UserFormState
    type?: CheckoutType
    transaction?: Transaction | TransactionError
  }
}

export const Route = createFileRoute('/success')({
  component: RouteComponent,
})

const RestartButton = ({ children, ...rest }: ButtonProps & LinkProps) => {
  return (
    <Button size="small" alignSelf="center" {...rest}>
      {children}
    </Button>
  )
}

const Link = createLink(RestartButton)

function RouteComponent() {
  const { user, type, transaction } = useRouterState({
    select: (s) => s.location.state,
  })
  // Opened directly, the page has no transaction.
  const orderId =
    transaction && 'id' in transaction ? transaction.id : undefined

  return (
    <Stack padding={24} gap={24}>
      <TopBar title="Checkout" hasBackButton={false} />
      <Stack textAlign="center" gap={8}>
        <Text as="h2">Thank you for your order!</Text>
        {orderId && (
          <Text>
            <strong>Order number:</strong> {orderId}
          </Text>
        )}
      </Stack>
      <Stack borderWidth="md" borderColor="gray30" gap={12} padding={12}>
        <Box>
          <strong>User</strong>
          <Text>{user?.email}</Text>
          <Text>{user?.mobileNumber}</Text>
        </Box>
        <Divider width="md" />
        <Box>
          <strong>Payment method</strong>
          <Text>Click to Pay</Text>
        </Box>
      </Stack>
      <Link to={`/${type || ''}`}>Restart</Link>
    </Stack>
  )
}
