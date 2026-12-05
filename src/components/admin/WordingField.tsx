'use client'

import { useAuth, useField, useLocale, useTranslation } from '@payloadcms/ui'
import { useMemo } from 'react'
import { LOCALE_META, type Locale } from '@/i18n/config'
import { WORDING_GROUPS, type WordingEntry, type WordingOverrides } from '@/i18n/wording'

type Props = { path: string; entries: WordingEntry[]; defaultLocale: Locale }

/**
 * One box per piece of wording, in the language picked with the switch at the top right (like
 * every other screen), with the built-in text as the placeholder: a shop owner sees what visitors
 * read today and only fills in what to change. Grouped by where the words appear.
 */
export const WordingField = ({ path, entries, defaultLocale }: Props) => {
  const { value, setValue } = useField<WordingOverrides>({ path })
  const { user } = useAuth<{ roles?: string[] }>()
  const { i18n } = useTranslation()
  const zh = i18n.language.startsWith('zh')
  const isAdmin = Boolean(user?.roles?.includes('admin'))
  const picked = useLocale()
  const locale = ((picked?.code as Locale | undefined) && picked.code in LOCALE_META ? picked.code : defaultLocale) as Locale

  const texts = useMemo(() => (value && typeof value === 'object' ? value : {}), [value])
  const set = (locale: Locale, key: string, text: string) => {
    const row = { ...(texts[locale] ?? {}) }
    if (text) row[key] = text
    else delete row[key]
    setValue({ ...texts, [locale]: row })
  }

  const sections = [
    ...WORDING_GROUPS.map((g) => ({
      title: zh ? g.label.zh : g.label.en,
      items: entries.filter((e) => !e.adminOnly && e.group === g.id),
    })),
    ...(isAdmin
      ? [
          {
            title: zh ? '行业与合规文案（仅管理员可见）' : 'Industry and compliance text (admins only)',
            items: entries.filter((e) => e.adminOnly),
          },
        ]
      : []),
  ].filter((s) => s.items.length)

  return (
    <div style={{ display: 'grid', gap: 28 }}>
      <p style={{ margin: 0, fontSize: 14, opacity: 0.85 }}>
        {zh ? '正在修改的语言：' : 'Language you are changing: '}
        <strong>{LOCALE_META[locale].label}</strong>
        {zh ? '。要改其他语言，用右上角的语言切换。灰色字是现在网站上显示的文字。' : '. Use the language switch at the top right for the others. Grey text is what the site shows today.'}
      </p>
      {sections.map((section) => (
        <section key={section.title} style={{ display: 'grid', gap: 14 }}>
          <h3 style={{ margin: 0 }}>{section.title}</h3>
          {section.items.map((e) => {
            const current = texts[locale]?.[e.key] ?? ''
            const fallback = e.defaults[locale] ?? ''
            const long = fallback.length > 60
            const label = zh ? e.label.zh : e.label.en
            const common = {
              value: current,
              placeholder: fallback,
              onChange: (ev: { target: { value: string } }) => set(locale, e.key, ev.target.value),
              style: {
                width: '100%',
                padding: '10px 12px',
                borderRadius: 6,
                border: `1px solid ${current ? 'var(--theme-success-500)' : 'var(--theme-elevation-200)'}`,
                background: 'var(--theme-input-bg)',
                color: 'var(--theme-text)',
                font: 'inherit',
                fontSize: 16,
              },
            }
            return (
              <label key={e.key} style={{ display: 'grid', gap: 4 }}>
                <span style={{ fontSize: 14, fontWeight: 500 }}>{label}</span>
                {long ? <textarea rows={3} {...common} /> : <input type="text" {...common} />}
              </label>
            )
          })}
        </section>
      ))}
    </div>
  )
}
