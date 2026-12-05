'use client'

import { useRowLabel, useTranslation } from '@payloadcms/ui'

const DAY_EN: Record<string, string> = { mo: 'Mon', tu: 'Tue', we: 'Wed', th: 'Thu', fr: 'Fri', sa: 'Sat', su: 'Sun' }
const DAY_ZH: Record<string, string> = { mo: '周一', tu: '周二', we: '周三', th: '周四', fr: '周五', sa: '周六', su: '周日' }

/**
 * A readable title for collapsed rows, so a list can stay folded and still be scanned:
 * "WhatsApp · +1 212 555 0186" for a contact button, "Mon, Tue · 12:00–20:00" for opening hours.
 */
export const SummaryRowLabel = () => {
  const { data, rowNumber } = useRowLabel<{
    type?: string
    value?: string
    days?: string[]
    opens?: string
    closes?: string
  }>()
  const { i18n } = useTranslation()
  const zh = i18n.language.startsWith('zh')
  const DAY = zh ? DAY_ZH : DAY_EN
  const n = (rowNumber ?? 0) + 1
  if (data?.opens || data?.closes || data?.days?.length) {
    const days = (data.days ?? []).map((d) => DAY[d.toLowerCase().slice(0, 2)] ?? d).join(zh ? '、' : ', ')
    return (
      <span>
        {days || `#${n}`}
        <span style={{ opacity: 0.7 }}> · {data.opens ?? '?'}–{data.closes ?? '?'}</span>
      </span>
    )
  }
  if (data?.type || data?.value) {
    return (
      <span>
        <span style={{ textTransform: 'capitalize' }}>{data.type ?? `#${n}`}</span>
        {data.value ? <span style={{ opacity: 0.7 }}> · {data.value}</span> : null}
      </span>
    )
  }
  return <span>#{n}</span>
}
