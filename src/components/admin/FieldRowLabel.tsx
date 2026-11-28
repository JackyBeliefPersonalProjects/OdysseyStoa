'use client'

import { useRowLabel } from '@payloadcms/ui'

/** Shows "Bedrooms · number" instead of "Field 01" on collapsed custom-field rows. */
export const FieldRowLabel = () => {
  const { data, rowNumber } = useRowLabel<{ label?: string; name?: string; type?: string }>()
  const title = data?.label || data?.name || `Field ${(rowNumber ?? 0) + 1}`
  return (
    <span>
      {title}
      {data?.type ? <span style={{ opacity: 0.6 }}> · {data.type}</span> : null}
    </span>
  )
}
