'use client'

import { useActionState, useState } from 'react'
import { submitInquiry, type InquiryState } from '@/app/(frontend)/actions'

import type { InquiryLabels } from './inquiry-labels'

export function InquiryForm({
  listingId,
  heading,
  locale,
  labels,
}: {
  listingId?: number
  heading?: string | null
  locale: string
  labels: InquiryLabels
}) {
  const [startedAt] = useState(() => Date.now())
  const [state, action, pending] = useActionState<InquiryState, FormData>(submitInquiry, { status: 'idle' })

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
