/** Helpers for writing pack starter content by hand. */

/** A value in the three launch languages. */
export const L = (en: string, zhHant: string, es: string) => ({ en, 'zh-Hant': zhHant, es })

/** Minimal Lexical rich text: one paragraph per string. */
export const rich = (...paragraphs: string[]) => ({
  root: {
    type: 'root',
    format: '',
    indent: 0,
    version: 1,
    direction: 'ltr',
    children: paragraphs.map((text) => ({
      type: 'paragraph',
      format: '',
      indent: 0,
      version: 1,
      direction: 'ltr',
      textFormat: 0,
      children: [{ type: 'text', text, format: 0, style: '', mode: 'normal', detail: 0, version: 1 }],
    })),
  },
})

/** Rich text in the three launch languages. */
export const richL = (en: string[], zhHant: string[], es: string[]) => ({ en: rich(...en), 'zh-Hant': rich(...zhHant), es: rich(...es) })
