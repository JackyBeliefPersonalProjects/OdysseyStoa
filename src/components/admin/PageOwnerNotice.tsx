'use client'

import { useAuth, useTranslation } from '@payloadcms/ui'

/**
 * Shop owners edit the words and pictures of a page, not its layout. Says so, and hides the
 * add / remove / drag controls of the sections (the server refuses such changes anyway).
 */
export const PageOwnerNotice = () => {
  const { user } = useAuth<{ roles?: string[] }>()
  const { i18n } = useTranslation()
  if (user?.roles?.includes('admin')) return null
  const zh = i18n.language.startsWith('zh')
  return (
    <>
      <style>{`.blocks-field__drawer-toggler, .blocks-field .array-actions, .blocks-field .collapsible__drag { display: none !important; }`}</style>
      <div style={{ border: '1px solid var(--theme-elevation-150)', borderRadius: 10, padding: '12px 16px', marginBottom: 20, fontSize: 14, lineHeight: 1.5 }}>
        {zh
          ? '展开下面的区块，直接改标题、文字和图片，改完点顶部「发布修改」。要增加、删除或调换区块，请联系建站方。'
          : 'Open a section below to change its heading, text or picture, then press Publish at the top. To add, remove or reorder sections, ask your site builder.'}
      </div>
    </>
  )
}
