'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'

interface Editable {
  source: 'page' | 'wording' | 'site' | 'spotlight'
  key: string
  text: string
  label: { en: string; zh: string }
  multiline: boolean
  kind: 'text' | 'link' | 'locked'
  adminUrl?: string
  menu?: boolean
}

const words = {
  en: {
    on: 'Edit text',
    off: 'Done editing',
    hint: 'Click any text with a dashed outline to change it.',
    admin: 'Admin',
    save: 'Save',
    saving: 'Saving…',
    cancel: 'Cancel',
    saved: 'Saved. Visitors see it now.',
    failed: 'Could not save',
    rich: 'This is formatted text (paragraphs, headings, links). Change it in the admin, in the section named above.',
    open: 'Open it in the admin',
    cleared: 'Saving it empty removes this text from the page. To bring it back later, fill it in again in the admin.',
    restore: 'Use the built-in text',
    locked: 'The main menu is part of how the site is built. Ask your site builder to change it.',
    language: 'Language',
  },
  zh: {
    on: '修改文字',
    off: '完成修改',
    hint: '点击带虚线框的文字，就能直接修改。',
    admin: '后台',
    save: '保存',
    saving: '保存中…',
    cancel: '取消',
    saved: '已保存，访客现在就能看到。',
    failed: '保存失败',
    rich: '这是带格式的长文字（分段、标题、链接）。请到后台修改，位置就是上面写的那个区块。',
    open: '到后台修改',
    cleared: '清空后保存，这段文字就不再显示。以后想找回，到后台重新填写即可。',
    restore: '恢复自带文字',
    locked: '顶部菜单属于网站的结构，需要请建站方修改。',
    language: '语言',
  },
}

const STORAGE_KEY = 'ostoa-edit-mode'
const MARK = 'data-ostoa-edit'
const UI = 'data-ostoa-edit-ui'
/** When the same words come from two places, the more specific source wins. */
const PRIORITY: Record<Editable['source'], number> = { page: 0, spotlight: 1, site: 2, wording: 3 }

const squash = (s: string) => s.replace(/\s+/g, ' ').trim()

const css = `
html.ostoa-editing [${MARK}] {
  outline: 2px dashed #f5a623 !important;
  outline-offset: 3px;
  cursor: pointer !important;
  border-radius: 2px;
}
html.ostoa-editing [${MARK}]:hover { background: rgba(245, 166, 35, 0.18) !important; }
.ostoa-edit-bar, .ostoa-edit-panel {
  position: fixed; z-index: 2147483000; font: 14px/1.5 system-ui, -apple-system, 'Segoe UI', sans-serif;
  color: #1a1a1a; background: #fff; border: 1px solid rgba(0,0,0,.18); box-shadow: 0 8px 30px rgba(0,0,0,.28);
  text-transform: none; letter-spacing: normal; text-align: left;
}
.ostoa-edit-bar { left: 16px; bottom: 16px; border-radius: 999px; padding: 6px; display: flex; gap: 6px; align-items: center; max-width: calc(100vw - 32px); }
.ostoa-edit-bar span { padding: 0 8px 0 4px; }
.ostoa-edit-bar button, .ostoa-edit-bar a, .ostoa-edit-panel button, .ostoa-edit-panel a.ostoa-btn {
  font: inherit; border-radius: 999px; padding: 8px 16px; border: 1px solid rgba(0,0,0,.2); background: #fff; color: #1a1a1a;
  cursor: pointer; text-decoration: none; white-space: nowrap; min-height: 40px; display: inline-flex; align-items: center;
}
.ostoa-edit-bar button.is-primary, .ostoa-edit-panel button.is-primary { background: #1a1a1a; color: #fff; border-color: #1a1a1a; }
.ostoa-edit-panel button:disabled { opacity: .6; cursor: default; }
.ostoa-edit-panel { left: 50%; bottom: 76px; transform: translateX(-50%); width: min(560px, calc(100vw - 32px)); border-radius: 14px; padding: 16px; display: grid; gap: 10px; }
.ostoa-edit-panel strong { font-size: 15px; }
.ostoa-edit-panel small { color: #555; }
.ostoa-edit-panel textarea, .ostoa-edit-panel input {
  width: 100%; box-sizing: border-box; font: inherit; font-size: 16px; padding: 10px 12px; border-radius: 8px;
  border: 1px solid rgba(0,0,0,.3); background: #fff; color: #1a1a1a;
}
.ostoa-edit-panel .ostoa-row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
.ostoa-edit-panel .ostoa-error { color: #b00020; }
.ostoa-edit-toast { position: fixed; z-index: 2147483001; left: 50%; bottom: 76px; transform: translateX(-50%); background: #1a1a1a; color: #fff; padding: 10px 18px; border-radius: 999px; font: 14px system-ui, sans-serif; }
`

/**
 * Edit mode on the public site, for logged-in owners and admins only (the layout renders this
 * component only when a login cookie is present, and the server refuses everyone else).
 *
 * Turned on, it asks the server what can be changed on this page, outlines every element whose
 * text is one of those, and opens a small editor when one is clicked. Saving writes through the
 * same rules as the admin forms and refreshes the page.
 */
export function EditMode({ language, localeLabel }: { language: 'en' | 'zh'; localeLabel: string }) {
  const s = words[language]
  const router = useRouter()
  const pathname = usePathname()
  const [allowed, setAllowed] = useState(false)
  const [editing, setEditing] = useState(false)
  const [items, setItems] = useState<Editable[]>([])
  const [meta, setMeta] = useState<{ locale: string; adminRoute: string }>({ locale: '', adminRoute: '/admin' })
  const [open, setOpen] = useState<Editable | null>(null)
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')
  const [version, setVersion] = useState(0)
  const itemsRef = useRef<Editable[]>([])

  // What can be changed on this page (also tells us whether this visitor is logged in).
  useEffect(() => {
    const ctrl = new AbortController()
    fetch(`/api/odyssey/editables?path=${encodeURIComponent(pathname)}`, { credentials: 'include', signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data: { locale: string; adminRoute: string; items: Editable[] }) => {
        const sorted = [...data.items].sort((a, b) => PRIORITY[a.source] - PRIORITY[b.source])
        itemsRef.current = sorted
        setItems(sorted)
        setMeta({ locale: data.locale, adminRoute: data.adminRoute })
        setAllowed(true)
        // "?edit=1" (the admin's shortcut) turns it on; after that it is remembered for this tab.
        if (new URLSearchParams(window.location.search).get('edit') === '1') window.sessionStorage.setItem(STORAGE_KEY, '1')
        if (window.sessionStorage.getItem(STORAGE_KEY) === '1') setEditing(true)
      })
      .catch((e: Error) => e.name !== 'AbortError' && setAllowed(false))
    return () => ctrl.abort()
  }, [pathname, version])

  // Outline every element whose own text is one of the editable texts.
  const mark = useCallback(() => {
    document.querySelectorAll(`[${MARK}]`).forEach((el) => el.removeAttribute(MARK))
    // The same words can come from two places ("Contact us" in the menu and as a footer heading):
    // keep every candidate, in priority order, and choose by where the element sits.
    const byText = new Map<string, number[]>()
    itemsRef.current.forEach((item, i) => {
      const key = squash(item.text)
      if (key) byText.set(key, [...(byText.get(key) ?? []), i])
    })
    if (!byText.size) return
    const choose = (candidates: number[] | undefined, el: Element) => {
      if (!candidates?.length) return undefined
      const inMenu = Boolean(el.closest('header nav, header [class*="nav"]'))
      return candidates.find((i) => Boolean(itemsRef.current[i].menu) === inMenu) ?? (inMenu ? undefined : candidates[0])
    }
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const parent = node.parentElement
      if (!parent || parent.closest(`[${UI}], script, style, noscript, textarea, select, option`)) continue
      // Prefer the element whose whole text matches; else this text node on its own.
      const whole = choose(byText.get(squash(parent.textContent ?? '')), parent)
      const own = whole ?? choose(byText.get(squash(node.textContent ?? '')), parent)
      if (own !== undefined && !parent.hasAttribute(MARK)) parent.setAttribute(MARK, String(own))
    }
  }, [])

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('ostoa-editing', editing)
    if (!editing) {
      document.querySelectorAll(`[${MARK}]`).forEach((el) => el.removeAttribute(MARK))
      return
    }
    mark()
    // The page re-renders after a save or when a carousel moves: mark again, but not in a loop.
    let timer = 0
    const observer = new MutationObserver((records) => {
      if (records.every((r) => r.type === 'attributes' && r.attributeName === MARK)) return
      window.clearTimeout(timer)
      timer = window.setTimeout(mark, 250)
    })
    observer.observe(document.body, { childList: true, subtree: true, characterData: true })

    const onClick = (e: MouseEvent) => {
      const target = e.target as Element | null
      if (!target || target.closest(`[${UI}]`)) return
      const el = target.closest(`[${MARK}]`)
      if (!el) return
      const item = itemsRef.current[Number(el.getAttribute(MARK))]
      if (!item) return
      e.preventDefault()
      e.stopPropagation()
      setOpen(item)
      setDraft(item.text)
      setError('')
    }
    document.addEventListener('click', onClick, true)
    return () => {
      observer.disconnect()
      window.clearTimeout(timer)
      document.removeEventListener('click', onClick, true)
      root.classList.remove('ostoa-editing')
    }
  }, [editing, items, mark])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 3000)
    return () => window.clearTimeout(timer)
  }, [toast])

  if (!allowed) return null

  const toggle = () => {
    const next = !editing
    window.sessionStorage.setItem(STORAGE_KEY, next ? '1' : '0')
    setEditing(next)
    setOpen(null)
  }

  const save = async (reset = false) => {
    if (!open) return
    setBusy(true)
    setError('')
    try {
      const res = await fetch('/api/odyssey/edit', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source: open.source, key: open.key, locale: meta.locale, value: draft, reset }),
      })
      const data = (await res.json().catch(() => ({}))) as { error?: string }
      if (!res.ok) throw new Error(data.error || String(res.status))
      setOpen(null)
      setToast(s.saved)
      router.refresh()
      setVersion((v) => v + 1)
    } catch (e) {
      setError(`${s.failed}: ${(e as Error).message}`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div {...{ [UI]: '' }}>
      <style>{css}</style>
      <div className="ostoa-edit-bar" role="region" aria-label={s.on}>
        <button type="button" className={editing ? '' : 'is-primary'} onClick={toggle} aria-pressed={editing}>
          ✎ {editing ? s.off : s.on}
        </button>
        {editing && <span>{s.hint}</span>}
        <a href={meta.adminRoute}>{s.admin}</a>
      </div>
      {open && (
        <div className="ostoa-edit-panel" role="dialog" aria-label={open.label[language]}>
          <strong>{open.label[language]}</strong>
          <small>
            {s.language}: {localeLabel}
          </small>
          {open.kind === 'locked' ? (
            <>
              <span>{s.locked}</span>
              <div className="ostoa-row">
                <button type="button" onClick={() => setOpen(null)}>
                  {s.cancel}
                </button>
              </div>
            </>
          ) : open.kind === 'link' ? (
            <>
              <span>{s.rich}</span>
              <div className="ostoa-row">
                <a className="ostoa-btn" href={open.adminUrl} target="_blank" rel="noopener noreferrer">
                  {s.open} ↗
                </a>
                <button type="button" onClick={() => setOpen(null)}>
                  {s.cancel}
                </button>
              </div>
            </>
          ) : (
            <>
              {open.multiline ? (
                <textarea rows={4} value={draft} maxLength={2000} autoFocus onChange={(e) => setDraft(e.target.value)} />
              ) : (
                <input
                  type="text"
                  value={draft}
                  maxLength={2000}
                  autoFocus
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && void save()}
                />
              )}
              {!draft.trim() && <small>{s.cleared}</small>}
              {error && (
                <span className="ostoa-error" role="alert">
                  {error}
                </span>
              )}
              <div className="ostoa-row">
                <button type="button" className="is-primary" disabled={busy || draft.trim() === open.text} onClick={() => void save()}>
                  {busy ? s.saving : s.save}
                </button>
                {open.source === 'wording' && (
                  <button type="button" disabled={busy} onClick={() => void save(true)}>
                    {s.restore}
                  </button>
                )}
                <button type="button" disabled={busy} onClick={() => setOpen(null)}>
                  {s.cancel}
                </button>
              </div>
            </>
          )}
        </div>
      )}
      {toast && (
        <div className="ostoa-edit-toast" role="status">
          {toast}
        </div>
      )}
    </div>
  )
}
