'use client'

import { useAuth, useConfig, useField, useTranslation } from '@payloadcms/ui'
import { useEffect, useMemo, useState } from 'react'
import { LOCALE_META, type Locale } from '@/i18n/config'
import type { WordingEntry, WordingOverrides } from '@/i18n/wording'

type Props = { path: string; entries: WordingEntry[]; defaultLocale: Locale }

/**
 * Every language side by side for each piece of wording, with the built-in text as the
 * placeholder, so a shop owner sees what visitors see today and only fills in what to change.
 * Shows the languages the site has turned on (Site settings → Languages).
 */
export const WordingField = ({ path, entries, defaultLocale }: Props) => {
  const { value, setValue } = useField<WordingOverrides>({ path })
  const { user } = useAuth<{ roles?: string[] }>()
  const { config } = useConfig()
  const { i18n } = useTranslation()
  const zh = i18n.language.startsWith('zh')
  const isAdmin = Boolean(user?.roles?.includes('admin'))
  const [locales, setLocales] = useState<Locale[]>([defaultLocale])

  useEffect(() => {
    fetch(`${config.serverURL}${config.routes.api}/globals/site?depth=0`, { credentials: 'include' })
      .then((r) => r.json())
      .then((site: { languages?: Locale[] | null }) =>
        setLocales([defaultLocale, ...(site.languages ?? []).filter((l) => l !== defaultLocale)]),
      )
      .catch(() => {})
  }, [config.serverURL, config.routes.api, defaultLocale])

  const texts = useMemo(() => (value && typeof value === 'object' ? value : {}), [value])
  const set = (locale: Locale, key: string, text: string) => {
    const row = { ...(texts[locale] ?? {}) }
    if (text) row[key] = text
    else delete row[key]
    setValue({ ...texts, [locale]: row })
  }

  const sections = [
    { title: zh ? '常用文字' : 'Everyday wording', items: entries.filter((e) => !e.adminOnly) },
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
      {sections.map((section) => (
        <section key={section.title} style={{ display: 'grid', gap: 14 }}>
          <h3 style={{ margin: 0 }}>{section.title}</h3>
          {section.items.map((e) => {
            const changed = locales.some((l) => texts[l]?.[e.key])
            return (
              <div
                key={e.key}
                style={{
                  border: `1px solid ${changed ? 'var(--theme-success-500)' : 'var(--theme-elevation-150)'}`,
                  borderRadius: 10,
                  padding: '12px 14px',
                  display: 'grid',
                  gap: 8,
                }}
              >
                <strong style={{ fontSize: 15 }}>{zh ? e.label.zh : e.label.en}</strong>
                {locales.map((l) => {
                  const current = texts[l]?.[e.key] ?? ''
                  const fallback = e.defaults[l] ?? ''
                  const long = fallback.length > 60
                  const common = {
                    value: current,
                    placeholder: fallback,
                    'aria-label': `${zh ? e.label.zh : e.label.en} · ${LOCALE_META[l].label}`,
                    onChange: (ev: { target: { value: string } }) => set(l, e.key, ev.target.value),
                    style: {
                      width: '100%',
                      padding: '8px 10px',
                      borderRadius: 6,
                      border: '1px solid var(--theme-elevation-200)',
                      background: 'var(--theme-input-bg)',
                      color: 'var(--theme-text)',
                      font: 'inherit',
                      fontSize: 15,
                    },
                  }
                  return (
                    <label key={l} style={{ display: 'grid', gap: 4 }}>
                      <span style={{ fontSize: 12, opacity: 0.7 }}>{LOCALE_META[l].label}</span>
                      {long ? <textarea rows={3} {...common} /> : <input type="text" {...common} />}
                    </label>
                  )
                })}
              </div>
            )
          })}
        </section>
      ))}
    </div>
  )
}
