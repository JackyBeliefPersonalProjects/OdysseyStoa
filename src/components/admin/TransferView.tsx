import { DefaultTemplate } from '@payloadcms/next/templates'
import type { AdminViewServerProps } from 'payload'
import { hasRole, type Role } from '@/access'
import { backupConfigured } from '@/portability/endpoints'
import { isEmptySite } from '@/portability/import'
import { TransferPanel } from './TransferPanel'

/**
 * Admin → Export and import (/admin/transfer): download the whole site as one file, or load such
 * a file into this site. Admins only: the page says so to anyone else, and the endpoints behind
 * the buttons check the role again.
 */
export async function TransferView({ initPageResult, params, searchParams }: AdminViewServerProps) {
  const { req, permissions, visibleEntities, locale } = initPageResult
  const zh = req.i18n.language.startsWith('zh')
  const isAdmin = hasRole(req.user as { roles?: Role[] } | null, 'admin')
  const empty = isAdmin ? await isEmptySite(req.payload) : false
  return (
    <DefaultTemplate
      i18n={req.i18n}
      locale={locale}
      params={params}
      payload={req.payload}
      permissions={permissions}
      searchParams={searchParams}
      user={req.user || undefined}
      visibleEntities={visibleEntities}
    >
      <div className="gutter--left gutter--right" style={{ paddingTop: 24, paddingBottom: 48, maxWidth: 860 }}>
        <h1 style={{ marginBottom: 8 }}>{zh ? '导出与导入' : 'Export and import'}</h1>
        {isAdmin ? (
          <TransferPanel language={zh ? 'zh' : 'en'} apiRoute={req.payload.config.routes.api} siteIsEmpty={empty} canBackup={backupConfigured()} />
        ) : (
          <p>{zh ? '只有管理员可以导出或导入整站。' : 'Only the admin can export or import the whole site.'}</p>
        )}
      </div>
    </DefaultTemplate>
  )
}
