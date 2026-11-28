import { RichText as LexicalRichText } from '@payloadcms/richtext-lexical/react'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'

export function RichText({ data }: { data?: unknown }) {
  if (!data || typeof data !== 'object') return null
  return <LexicalRichText className="prose" data={data as SerializedEditorState} />
}
