import { DEFAULT_LOCALE } from '@/i18n/config'

/**
 * How "this text was cleared on purpose" is stored. Payload treats an empty localized text as
 * "not translated yet" and shows the main language instead, and it refuses an empty required
 * field; a single space is neither, so it is used where plain empty would not stick.
 */
export const BLANK = ' '

/** The value to store for a cleared text in `locale`. */
export const blankValue = (locale: string, required = false): string | null => (required || locale !== DEFAULT_LOCALE ? BLANK : null)

/** A copy of a document with cleared texts as '' (so `text && …` hides them). Top level only. */
export const withoutBlanks = <T>(doc: T): T => {
  if (!doc || typeof doc !== 'object') return doc
  const out = { ...doc } as Record<string, unknown>
  for (const [k, v] of Object.entries(out)) if (typeof v === 'string' && v && !v.trim()) out[k] = ''
  return out as T
}
