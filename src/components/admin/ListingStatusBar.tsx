'use client'

import { Button, toast, useConfig, useDocumentInfo, useFormModified, useLocale, useTranslation } from '@payloadcms/ui'
import { useState } from 'react'

const text = {
  en: {
    live: 'On the website: visitors can see it.',
    liveChanged: 'On the website, but your latest changes are not live yet.',
    hidden: 'Not on the website: visitors cannot see it.',
    publish: 'Put on the website',
    publishChanges: 'Publish my changes',
    unpublish: 'Take off the website',
    confirm: 'Take this off the website? You can put it back any time.',
    saveFirst: 'Save or publish your changes first.',
    done: 'Taken off the website.',
    failed: 'Could not take it off. Please try again.',
    editing: 'You are editing the',
    version: 'version. Switch language at the top right.',
    soldOutHint: 'Sold out but coming back? Tick "Sold out" below instead.',
  },
  zh: {
    live: '已上架：客人能在网站上看到。',
    liveChanged: '已上架，但你刚才的修改还没发布。',
    hidden: '未上架：客人看不到。',
    publish: '上架',
    publishChanges: '发布修改',
    unpublish: '下架',
    confirm: '确定下架吗？客人将看不到它，之后随时可以重新上架。',
    saveFirst: '请先保存或发布刚才的修改。',
    done: '已下架。',
    failed: '下架失败，请重试。',
    editing: '你正在编辑',
    version: '版本。要改其他语言，点右上角的语言切换。',
    soldOutHint: '只是暂时卖完、还会补货？勾选下面的「已售罄」就好，不用下架。',
  },
}

/**
 * Top of the listing form: is it on the website, one big button to put it on or take it off,
 * and which language is being edited. Payload's own unpublish lives in a small menu next to
 * Publish, which shop owners do not find on a phone.
 */
export const ListingStatusBar = () => {
  const { id, collectionSlug, hasPublishedDoc, unpublishedVersionCount } = useDocumentInfo()
  const modified = useFormModified()
  const locale = useLocale()
  const { i18n } = useTranslation()
  const { config } = useConfig()
  const [busy, setBusy] = useState(false)
  const s = i18n.language.startsWith('zh') ? text.zh : text.en
  const localeLabel =
    typeof locale.label === 'string' ? locale.label : (locale.label?.[i18n.language] ?? locale.code)

  const live = Boolean(id && hasPublishedDoc)
  const pending = live && (modified || unpublishedVersionCount > 0)

  // Same as pressing Payload's own Publish button (which knows the right endpoint, locale and
  // upload handling), just bigger and where owners look.
  const publish = () => document.getElementById('action-save')?.click()

  const unpublish = async () => {
    if (modified) return toast.error(s.saveFirst)
    if (!window.confirm(s.confirm)) return
    setBusy(true)
    try {
      const res = await fetch(
        `${config.serverURL}${config.routes.api}/${collectionSlug}/${id}?depth=0&unpublishAllLocales=true`,
        {
          method: 'PATCH',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json', 'Accept-Language': i18n.language },
          body: JSON.stringify({ _status: 'draft' }),
        },
      )
      if (!res.ok) throw new Error(String(res.status))
      toast.success(s.done)
      window.location.reload()
    } catch {
      toast.error(s.failed)
      setBusy(false)
    }
  }

  const tone = live ? (pending ? '#b26b00' : '#1d7a3a') : '#6b6b6b'
  return (
    <div
      style={{
        border: `2px solid ${tone}`,
        borderRadius: 10,
        padding: '14px 16px',
        marginBottom: 20,
        display: 'grid',
        gap: 10,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <strong style={{ color: tone, fontSize: 16, flex: '1 1 220px' }}>
          {live ? '● ' : '○ '}
          {live ? (pending ? s.liveChanged : s.live) : s.hidden}
        </strong>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {(!live || pending) && (
            <Button buttonStyle="primary" size="medium" margin={false} onClick={publish} disabled={busy}>
              {live ? s.publishChanges : s.publish}
            </Button>
          )}
          {live && (
            <Button buttonStyle="secondary" size="medium" margin={false} onClick={() => void unpublish()} disabled={busy}>
              {s.unpublish}
            </Button>
          )}
        </div>
      </div>
      {live && <div style={{ fontSize: 13, opacity: 0.8 }}>{s.soldOutHint}</div>}
      <div style={{ fontSize: 13, opacity: 0.8 }}>
        {s.editing} <strong>{localeLabel}</strong> {s.version}
      </div>
    </div>
  )
}
