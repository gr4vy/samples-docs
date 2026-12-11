export interface CheckoutSession {
  id: string
}

export interface Transaction {
  id: string
  status: string
}

export interface TransactionError {
  status: string
  message: string
}

// These call this app's own server (server/api.ts), which calls Gr4vy with
// your private key. The browser never holds a Gr4vy token.
const post = (url: string, body: Record<string, unknown> = {}) =>
  fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

export const createCheckoutSession = async () => {
  const response = await post('/api/checkout-sessions')
  if (!response.ok) {
    const { message } = (await response.json()) as TransactionError
    throw new Error(message ?? `Checkout session: ${response.status}`)
  }
  return response.json() as Promise<CheckoutSession>
}

export const createTransaction = async (sessionId: string) => {
  const response = await post('/api/transactions', { sessionId })
  return response.json() as Promise<Transaction | TransactionError>
}
