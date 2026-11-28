import type { Localized } from '@/listing-fields/types'

/** Theme metadata, safe to import from the Payload config (no React). */
export interface ThemeManifest {
  id: string
  label: Localized
}

export const builtinThemes: ThemeManifest[] = [
  { id: 'classic', label: { en: 'Classic (light, editorial)', zh: '经典（浅色，杂志风）' } },
  { id: 'midnight', label: { en: 'Midnight (dark, modern)', zh: '午夜（深色，现代）' } },
]
