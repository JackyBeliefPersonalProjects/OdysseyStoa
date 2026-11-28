'use client'

import { useState } from 'react'

export function CopyButton({ text, label, doneLabel }: { text: string; label: string; doneLabel: string }) {
  const [done, setDone] = useState(false)
  return (
    <button
      type="button"
      className="copy-button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text)
          setDone(true)
          setTimeout(() => setDone(false), 2000)
        } catch {
          /* clipboard blocked: the value is still visible to copy by hand */
        }
      }}
    >
      {done ? doneLabel : label}
    </button>
  )
}
