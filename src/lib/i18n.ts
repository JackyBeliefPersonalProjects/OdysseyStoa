/**
 * Admin label helper. Payload accepts `{ en, zh }` objects anywhere a label is expected,
 * which keeps the admin bilingual without a separate translation file.
 */
export const t = (en: string, zh: string) => ({ en, zh })
