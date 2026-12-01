'use client'

import Script from 'next/script'
import { useActionState, useCallback, useEffect, useRef, useState } from 'react'
import { submitInquiry, type InquiryState } from '@/app/(frontend)/actions'

import type { InquiryLabels } from './inquiry-labels'

const TURNSTILE_SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

type Turnstile = {
  render: (el: HTMLElement, opts: { sitekey: string; language?: string }) => string
  reset: (id: string) => void
  remove: (id: string) => void
}
declare global {
  interface Window {
    turnstile?: Turnstile
  }
}

export function InquiryForm({
  listingId,
  heading,
  locale,
  labels,
  turnstileSiteKey,
}: {
  listingId?: number
  heading?: string | null
  locale: string
  labels: InquiryLabels
  /** Set when Cloudflare Turnstile is configured on the server. */
  turnstileSiteKey?: string
}) {
  const [startedAt] = useState(() => Date.now())
  const [state, action, pending] = useActionState<InquiryState, FormData>(submitInquiry, { status: 'idle' })

  // Turnstile adds a hidden "cf-turnstile-response" field to the form once the visitor passes.
  const box = useRef<HTMLDivElement>(null)
  const widget = useRef<string | null>(null)
  const renderWidget = useCallback(() => {
    if (!turnstileSiteKey || !window.turnstile || !box.current || widget.current !== null) return
    widget.current = window.turnstile.render(box.current, { sitekey: turnstileSiteKey, language: locale })
  }, [turnstileSiteKey, locale])
  useEffect(() => {
    renderWidget()
    return () => {
      if (widget.current !== null) window.turnstile?.remove(widget.current)
      widget.current = null
    }
  }, [renderWidget])
  // A token works once: after a failed send, get a fresh one.
  useEffect(() => {
    if (state.status === 'error' && widget.current !== null) window.turnstile?.reset(widget.current)
  }, [state])

  if (state.status === 'success') {
    return (
      <div className="notice success" role="status">
        {labels.thanks}
      </div>
    )
  }

  return (
    <form action={action} className="inquiry-form">
      {heading && <h2>{heading}</h2>}
      {listingId && <input type="hidden" name="listing" value={listingId} />}
      <input type="hidden" name="locale" value={locale} />
      {/* Honeypot: real visitors never see or fill this. */}
      <input type="text" name="company_website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
      <input type="hidden" name="startedAt" value={startedAt} />
      <label>
        {labels.name}
        <input name="name" required maxLength={120} autoComplete="name" />
      </label>
      <label>
        {labels.email}
        <input name="email" type="email" required maxLength={200} autoComplete="email" />
      </label>
      <label>
        <span>
          {labels.phone} <span className="muted">{labels.optional}</span>
        </span>
        <input name="phone" type="tel" maxLength={40} autoComplete="tel" />
      </label>
      <label>
        {labels.message}
        <textarea name="message" required rows={5} maxLength={5000} />
      </label>
      {turnstileSiteKey && (
        <>
          <Script src={TURNSTILE_SCRIPT} onReady={renderWidget} />
          <div ref={box} className="turnstile" />
        </>
      )}
      {state.status === 'error' && (
        <p className="notice error" role="alert">
          {state.message}
        </p>
      )}
      <button type="submit" className="button" disabled={pending}>
        {pending ? labels.sending : labels.send}
      </button>
    </form>
  )
}
