import type { Locale } from '../config'
import { en, type MessageKey, type Messages } from './en'
import { es } from './es'
import { zhHans } from './zh-Hans'
import { zhHant } from './zh-Hant'

export type { MessageKey, Messages }

/** Core strings per locale. Missing keys fall back to English. */
export const coreMessages: Record<Locale, Messages> = {
  en,
  'zh-Hant': zhHant,
  'zh-Hans': zhHans,
  es,
  ko: {},
  ru: {},
}

export type Translate = (key: MessageKey | (string & {}), vars?: Record<string, string | number>) => string

/**
 * Build a translator. Lookup order: the site's own rewording for the locale (admin → Site
 * wording) → pack strings for the locale → core strings for the locale → pack English → core
 * English → the key itself.
 */
export const createTranslator = (
  locale: Locale,
  packMessages: Partial<Record<Locale, Messages>> = {},
  overrides: Messages = {},
): Translate => {
  const chain: Messages[] = [overrides, packMessages[locale] ?? {}, coreMessages[locale] ?? {}, packMessages.en ?? {}, en]
  return (key, vars) => {
    let text = key as string
    for (const m of chain) {
      const v = m[key]
      if (v !== undefined) {
        text = v
        break
      }
    }
    return vars ? text.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? `{${k}}`)) : text
  }
}
