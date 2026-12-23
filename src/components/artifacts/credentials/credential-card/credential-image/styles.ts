import type { CredentialKind } from '@/components/artifacts/credentials/shared'

// A certificate is a landscape page; a badge is a square
export const ASPECT: Record<CredentialKind, string> = {
  certificates: 'aspect-[297/210]',
  badges: 'aspect-square',
}
