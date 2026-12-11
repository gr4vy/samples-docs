import {
  CardNumber as BaseCardNumber,
  ExpiryDate as BaseExpiryDate,
  SecurityCode as BaseSecurityCode,
} from '@gr4vy/secure-fields-react'
import type { ComponentProps, ComponentType } from 'react'

// Secure Fields passes className to its input, but its types leave it out.
// The three fields take the same props.
type SecureInputProps = ComponentProps<typeof BaseCardNumber> & {
  className?: string
}

export const CardNumber = BaseCardNumber as ComponentType<SecureInputProps>
export const ExpiryDate = BaseExpiryDate as ComponentType<SecureInputProps>
export const SecurityCode = BaseSecurityCode as ComponentType<SecureInputProps>
