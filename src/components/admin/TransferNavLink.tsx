'use client'

import { useAuth, useConfig, useTranslation } from '@payloadcms/ui'
import Link from 'next/link'

/** Menu link to "Export and import", shown to admins only (the page itself checks again). */
export const TransferNavLink = () => {
  const { user } = useAuth<{ roles?: string[] }>()
  const { config } = useConfig()
  const { i18n } = useTranslation()
  if (!user?.roles?.includes('admin')) return null
  return (
    <Link href={`${config.routes.admin}/transfer`} className="nav__link" style={{ marginTop: 12 }}>
      <span className="nav__link-label">{i18n.language.startsWith('zh') ? '⇅ 导出与导入' : '⇅ Export and import'}</span>
    </Link>
  )
}
