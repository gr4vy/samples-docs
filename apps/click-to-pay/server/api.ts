import fs from 'node:fs'
import { Gr4vy, withToken } from '@gr4vy/sdk'
import { ORDER } from '../src/order'
import type { IncomingMessage, ServerResponse } from 'node:http'
import type { Connect, Plugin } from 'vite'

// The two calls that need your private key run here, on the server: create a
// checkout session, then a transaction with it. The browser gets the session
// ID and the transaction result, never a token.

export interface ServerEnv {
  VITE_GR4VY_ID?: string
  VITE_GR4VY_ENVIRONMENT?: string
  GR4VY_MERCHANT_ACCOUNT_ID?: string
}

let client: Gr4vy | undefined

const gr4vy = (env: ServerEnv) =>
  (client ??= new Gr4vy({
    id: env.VITE_GR4VY_ID,
    server:
      env.VITE_GR4VY_ENVIRONMENT === 'production' ? 'production' : 'sandbox',
    merchantAccountId: env.GR4VY_MERCHANT_ACCOUNT_ID || 'default',
    bearerAuth: withToken({
      privateKey: fs.readFileSync('private_key.pem', 'utf8'),
    }),
  }))

const readJson = async (req: IncomingMessage) => {
  let body = ''
  for await (const chunk of req) body += chunk
  return body ? (JSON.parse(body) as Record<string, unknown>) : {}
}

const send = (res: ServerResponse, status: number, body: unknown) => {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json')
  res.end(JSON.stringify(body))
}

const fail = (res: ServerResponse, err: unknown) => {
  console.error(err)
  send(res, 500, {
    status: '500',
    message: err instanceof Error ? err.message : String(err),
  })
}

const routes =
  (env: ServerEnv): Connect.NextHandleFunction =>
  async (req, res, next) => {
    if (req.method !== 'POST') return next()

    if (req.url === '/api/checkout-sessions') {
      try {
        const session = await gr4vy(env).checkoutSessions.create({})
        return send(res, 200, { id: session.id })
      } catch (err) {
        return fail(res, err)
      }
    }

    if (req.url === '/api/transactions') {
      try {
        const { sessionId } = await readJson(req)
        if (typeof sessionId !== 'string' || !sessionId) {
          return send(res, 400, {
            status: '400',
            message: 'sessionId is required',
          })
        }
        const transaction = await gr4vy(env).transactions.create({
          // The price is set here, not by the browser.
          amount: ORDER.amount,
          currency: ORDER.currency,
          paymentMethod: { method: 'checkout-session', id: sessionId },
        })
        return send(res, 200, {
          id: transaction.id,
          status: transaction.status,
        })
      } catch (err) {
        return fail(res, err)
      }
    }

    next()
  }

export const api = (env: ServerEnv): Plugin => ({
  name: 'gr4vy-api',
  configureServer: (server) => {
    server.middlewares.use(routes(env))
  },
  configurePreviewServer: (server) => {
    server.middlewares.use(routes(env))
  },
})
