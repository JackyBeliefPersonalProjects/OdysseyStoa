import type { PageContext } from '@/i18n/server'
import { Header as SharedHeader } from '@/themes/shared/Header'
import { AgeGate } from './AgeGate'

/** The shared header, plus the 18+ entry screen until the visitor has confirmed their age. */
export function Header({ ctx }: { ctx: PageContext }) {
  return (
    <>
      <AgeGate ctx={ctx} />
      <SharedHeader ctx={ctx} />
    </>
  )
}
