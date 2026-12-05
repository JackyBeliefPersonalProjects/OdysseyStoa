'use client'

import { useAuth } from '@payloadcms/ui'
import type { ReactNode } from 'react'

/**
 * Wraps the whole admin. For shop owners it hides the controls that belong to the site builder
 * and only add noise on a phone: the "API" and "Versions" tabs of a document, and the "Columns"
 * and "Filters" buttons of a list (search stays). Admins see everything. This is tidying, not
 * security: what an owner may change is enforced by each collection's access rules.
 */
export const OwnerChrome = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth<{ roles?: string[] }>()
  const owner = Boolean(user) && !user?.roles?.includes('admin')
  return (
    <>
      {owner && (
        <style>{`
          a.doc-tab[href$="/api"], a.doc-tab[href$="/versions"],
          .list-controls__toggle-columns, .list-controls__toggle-where { display: none !important; }
        `}</style>
      )}
      {children}
    </>
  )
}
