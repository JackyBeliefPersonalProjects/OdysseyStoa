'use client'

import { Button, toast, useConfig, useDocumentInfo, useLocale, useTranslation } from '@payloadcms/ui'
import { useEffect, useState } from 'react'

const text = {
  en: {
    title: 'Headline picks',
    on: 'In the headline picks on the home page.',
    off: 'Not in the headline picks.',
    paused: 'In the headline picks list, but switched off there.',
    saveFirst: 'Save this entry first, then you can put it in the headline picks.',
    badge: 'Small label on the picture (optional), e.g. "New this week"',
    add: 'Put in the headline picks',
    update: 'Save label',
    remove: 'Take out',
    added: 'Added to the headline picks.',
    updated: 'Label saved.',
    removed: 'Taken out of the headline picks.',
    failed: 'That did not work. Please try again.',
    order: 'Change the order',
  },
  zh: {
    title: '头条推荐',
    on: '已在首页的头条推荐里。',
    off: '不在头条推荐里。',
    paused: '在头条推荐列表里，但那边设成了停用。',
    saveFirst: '请先保存这条资料，然后才能放进头条推荐。',
    badge: '图片上的小角标（可选），例如「本周新会员」',
    add: '放进头条推荐',
    update: '保存角标',
    remove: '移出',
    added: '已放进头条推荐。',
    updated: '角标已保存。',
    removed: '已移出头条推荐。',
    failed: '操作没有成功，请重试。',
    order: '调整顺序',
  },
}

type Spotlight = { id: number | string; badge?: string | null; active?: boolean | null }

/**
 * On a listing's form: whether it is in the headline picks, and one button to put it in or take
 * it out, with an optional badge. It creates or deletes the matching Spotlight entry, so the
 * Spotlights list stays the single place that decides what the headline area shows and in which
 * order; owners no longer need to open it for the everyday case.
 */
export const ListingSpotlightPanel = () => {
  const { id } = useDocumentInfo()
  const { config } = useConfig()
  const locale = useLocale()
  const { i18n } = useTranslation()
  const s = i18n.language.startsWith('zh') ? text.zh : text.en
  const api = `${config.serverURL ?? ''}${config.routes.api}`
  const qs = locale?.code ? `&locale=${locale.code}` : ''

  const [entry, setEntry] = useState<Spotlight | null | undefined>(undefined)
  const [badge, setBadge] = useState('')
  const [busy, setBusy] = useState(false)

  // Bumped after each change to read the entry again.
  const [version, setVersion] = useState(0)
  useEffect(() => {
    if (!id) return
    const ctrl = new AbortController()
    fetch(`${api}/spotlights?depth=0&limit=1&where[listing][equals]=${id}${qs}`, { credentials: 'include', signal: ctrl.signal })
      .then((r) => r.json())
      .then((data: { docs?: Spotlight[] }) => {
        const found = data.docs?.[0] ?? null
        setEntry(found)
        setBadge(found?.badge ?? '')
      })
      .catch((e: Error) => e.name !== 'AbortError' && setEntry(null))
    return () => ctrl.abort()
  }, [api, id, qs, version])

  const send = async (method: string, url: string, body: object | undefined, done: string) => {
    setBusy(true)
    try {
      const res = await fetch(url, {
        method,
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', 'Accept-Language': i18n.language },
        body: body ? JSON.stringify(body) : undefined,
      })
      if (!res.ok) throw new Error(String(res.status))
      toast.success(done)
      setVersion((v) => v + 1)
    } catch {
      toast.error(s.failed)
    } finally {
      setBusy(false)
    }
  }

  const box: React.CSSProperties = {
    border: '1px solid var(--theme-elevation-150)',
    borderRadius: 10,
    padding: '14px 16px',
    marginBottom: 20,
    display: 'grid',
    gap: 10,
  }
  if (!id) {
    return (
      <div style={box}>
        <strong>★ {s.title}</strong>
        <span style={{ fontSize: 13, opacity: 0.8 }}>{s.saveFirst}</span>
      </div>
    )
  }
  if (entry === undefined) return null

  const inPicks = Boolean(entry)
  const status = !entry ? s.off : entry.active === false ? s.paused : s.on
  return (
    <div style={{ ...box, borderColor: inPicks && entry?.active !== false ? 'var(--theme-success-500)' : box.border as string }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
        <strong style={{ flex: '1 1 220px' }}>
          ★ {s.title}: <span style={{ fontWeight: 400 }}>{status}</span>
        </strong>
        {inPicks && (
          <a href={`${config.routes.admin}/collections/spotlights`} style={{ fontSize: 13 }}>
            {s.order} →
          </a>
        )}
      </div>
      <label style={{ display: 'grid', gap: 4, fontSize: 13 }}>
        {s.badge}
        <input
          type="text"
          value={badge}
          maxLength={60}
          onChange={(e) => setBadge(e.target.value)}
          style={{
            padding: '10px 12px',
            fontSize: 16,
            borderRadius: 'var(--style-radius-s, 4px)',
            border: '1px solid var(--theme-elevation-150)',
            background: 'var(--theme-input-bg, var(--theme-elevation-0))',
            color: 'var(--theme-text)',
          }}
        />
      </label>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {!entry ? (
          <Button
            buttonStyle="primary"
            size="medium"
            margin={false}
            disabled={busy}
            onClick={() => void send('POST', `${api}/spotlights?depth=0${qs}`, { listing: id, badge: badge.trim() || undefined, active: true }, s.added)}
          >
            {s.add}
          </Button>
        ) : (
          <>
            {(badge.trim() || '') !== (entry.badge ?? '') && (
              <Button
                buttonStyle="primary"
                size="medium"
                margin={false}
                disabled={busy}
                onClick={() => void send('PATCH', `${api}/spotlights/${entry.id}?depth=0${qs}`, { badge: badge.trim() || null }, s.updated)}
              >
                {s.update}
              </Button>
            )}
            <Button
              buttonStyle="secondary"
              size="medium"
              margin={false}
              disabled={busy}
              onClick={() => void send('DELETE', `${api}/spotlights/${entry.id}`, undefined, s.removed)}
            >
              {s.remove}
            </Button>
          </>
        )}
      </div>
    </div>
  )
}
