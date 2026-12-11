// Only VITE_ variables reach the browser, and none of them is a secret. Vite
// replaces each one at build time, so read them by name.
export const env = {
  VITE_GR4VY_ENVIRONMENT: (import.meta.env.VITE_GR4VY_ENVIRONMENT ===
  'production'
    ? 'production'
    : 'sandbox') as 'sandbox' | 'production',
  VITE_GR4VY_ID: import.meta.env.VITE_GR4VY_ID as string | undefined,
  VITE_SRC_DPA_ID: import.meta.env.VITE_SRC_DPA_ID as string | undefined,
  VITE_DPA_NAME: import.meta.env.VITE_DPA_NAME as string | undefined,
}
