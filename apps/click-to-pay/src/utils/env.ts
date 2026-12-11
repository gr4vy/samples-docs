const getEnvVar = (name: string) =>
  import.meta && import.meta.env && (import.meta.env[name] as string)

// Only VITE_ variables reach the browser, and none of them is a secret.
export const env = {
  VITE_GR4VY_ENVIRONMENT: (getEnvVar('VITE_GR4VY_ENVIRONMENT') === 'production'
    ? 'production'
    : 'sandbox') as 'sandbox' | 'production',
  VITE_GR4VY_ID: getEnvVar('VITE_GR4VY_ID'),
  VITE_SRC_DPA_ID: getEnvVar('VITE_SRC_DPA_ID'),
  VITE_DPA_NAME: getEnvVar('VITE_DPA_NAME'),
}
