import type { PageContext } from '@/i18n/server'
import { Header as SharedHeader } from '@/themes/shared/Header'
import { TopBar } from './TopBar'

export function Header({ ctx }: { ctx: PageContext }) {
  return (
    <>
      <TopBar ctx={ctx} />
      <SharedHeader ctx={ctx} />
    </>
  )
}
