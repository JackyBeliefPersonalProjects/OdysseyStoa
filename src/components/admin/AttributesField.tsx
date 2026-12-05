'use client'

import { useConfig, useField, useFormFields, useLocale } from '@payloadcms/ui'
import { useEffect, useMemo, useState } from 'react'

type Input = 'text' | 'textarea' | 'number' | 'checkbox' | 'select' | 'multiSelect' | 'url' | 'email' | 'date' | 'pairs'

type Pair = { name: string; value: string }

interface FieldDef {
  name: string
  label: string
  type: string
  required?: boolean | null
  helpText?: string | null
  unit?: string | null
  translatable?: boolean | null
  options?: { label: string; value: string }[] | null
}

type Values = Record<string, unknown>

const box: React.CSSProperties = {
  width: '100%',
  padding: '10px 12px',
  fontSize: 16, // 16px stops iOS from zooming into the field
  borderRadius: 'var(--style-radius-s, 4px)',
  border: '1px solid var(--theme-elevation-150)',
  background: 'var(--theme-input-bg, var(--theme-elevation-0))',
  color: 'var(--theme-text)',
}

/**
 * Form editor for a listing's custom fields. Reads the field definitions of the selected
 * listing type and renders one input per field, instead of a raw JSON box. Values of fields
 * marked "different per language" are stored per locale in `localizedAttributes`.
 */
export const AttributesField = ({ path, inputs }: { path: string; inputs?: Record<string, Input> }) => {
  const { value, setValue, showError, errorMessage } = useField<Values | null>({ path })
  const localized = useField<Values | null>({ path: 'localizedAttributes' })
  const typeValue = useFormFields(([fields]) => fields.listingType?.value)
  const typeId = typeValue && typeof typeValue === 'object' ? (typeValue as { id?: unknown }).id : typeValue
  const locale = useLocale()
  const { config } = useConfig()
  const defaultLocale = config.localization ? config.localization.defaultLocale : 'en'
  const isDefaultLocale = !locale?.code || locale.code === defaultLocale

  // Definitions are kept with the type/locale they were loaded for, so a stale set is never shown.
  const key = typeId ? `${String(typeId)}:${locale?.code ?? ''}` : null
  const [loaded, setLoaded] = useState<{ key: string; defs: FieldDef[] | null; error: string | null } | null>(null)
  const defs = key && loaded?.key === key ? loaded.defs : null
  const loadError = key && loaded?.key === key ? loaded.error : null

  useEffect(() => {
    if (!key) return
    const ctrl = new AbortController()
    const api = `${config.serverURL ?? ''}${config.routes.api}`
    fetch(`${api}/listing-types/${typeId}?depth=0${locale?.code ? `&locale=${locale.code}` : ''}`, {
      credentials: 'include',
      signal: ctrl.signal,
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((doc: { fields?: FieldDef[] }) => setLoaded({ key, defs: doc.fields ?? [], error: null }))
      .catch((e: Error) => e.name !== 'AbortError' && setLoaded({ key, defs: null, error: e.message }))
    return () => ctrl.abort()
  }, [key, typeId, locale?.code, config.serverURL, config.routes.api])

  const shared = useMemo(() => (value && typeof value === 'object' ? value : {}), [value])
  const perLocale = useMemo(() => (localized.value && typeof localized.value === 'object' ? localized.value : {}), [localized.value])

  const setShared = (name: string, v: unknown) => {
    const next = { ...shared }
    if (v === '' || v === undefined || v === null || (Array.isArray(v) && !v.length)) delete next[name]
    else next[name] = v
    setValue(next)
  }
  const setTranslated = (name: string, v: unknown) => {
    const next = { ...perLocale }
    if (v === '' || v === undefined || v === null || (Array.isArray(v) && !v.length)) delete next[name]
    else next[name] = v
    localized.setValue(next)
  }

  return (
    <div className="field-type" style={{ marginBottom: 'var(--spacing-field, 24px)' }}>
      <label className="field-label" style={{ display: 'block', marginBottom: 8 }}>
        Custom fields / 自定义字段
      </label>
      {!typeId && <p style={{ opacity: 0.7 }}>Choose a type first. / 请先选择类型。</p>}
      {loadError && <p style={{ color: 'var(--theme-error-500)' }}>Could not load the fields ({loadError}).</p>}
      {showError && errorMessage && (
        <p role="alert" style={{ color: 'var(--theme-error-500)', whiteSpace: 'pre-line' }}>
          {errorMessage}
        </p>
      )}
      {defs && !defs.length && <p style={{ opacity: 0.7 }}>This type has no custom fields. / 该类型没有自定义字段。</p>}
      <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
        {defs?.map((def) => {
          const translated = Boolean(def.translatable) && !isDefaultLocale
          const current = translated ? perLocale[def.name] : shared[def.name]
          const onChange = (v: unknown) => (translated ? setTranslated(def.name, v) : setShared(def.name, v))
          const input = inputs?.[def.type] ?? 'text'
          const id = `attr-${def.name}`
          return (
            <div key={def.name} style={input === 'textarea' || input === 'pairs' ? { gridColumn: '1 / -1' } : undefined}>
              <label htmlFor={id} style={{ display: 'block', fontWeight: 500, marginBottom: 4 }}>
                {def.label}
                {def.required ? <span style={{ color: 'var(--theme-error-500)' }}> *</span> : null}
                {def.unit ? <span style={{ opacity: 0.6 }}> ({def.unit})</span> : null}
              </label>
              <AttributeInput id={id} input={input} def={def} value={current} onChange={onChange} placeholder={translated ? String(shared[def.name] ?? '') : undefined} />
              {(def.helpText || (def.translatable && !isDefaultLocale)) && (
                <small style={{ display: 'block', opacity: 0.7, marginTop: 4 }}>
                  {def.helpText}
                  {def.translatable && !isDefaultLocale ? ` Leave empty to show the ${defaultLocale} text. / 留空则显示主语言内容。` : ''}
                </small>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function AttributeInput({
  id,
  input,
  def,
  value,
  onChange,
  placeholder,
}: {
  id: string
  input: Input
  def: FieldDef
  value: unknown
  onChange: (v: unknown) => void
  placeholder?: string
}) {
  const str = value === undefined || value === null ? '' : String(value)
  switch (input) {
    case 'textarea':
      return <textarea id={id} rows={4} style={box} value={str} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    case 'number':
      return (
        <input
          id={id}
          type="number"
          inputMode="decimal"
          style={box}
          value={str}
          onChange={(e) => onChange(e.target.value === '' ? undefined : Number(e.target.value))}
        />
      )
    case 'checkbox':
      return (
        <select id={id} style={box} value={value === true ? 'true' : value === false ? 'false' : ''} onChange={(e) => onChange(e.target.value === '' ? undefined : e.target.value === 'true')}>
          <option value="">—</option>
          <option value="true">Yes / 是</option>
          <option value="false">No / 否</option>
        </select>
      )
    case 'select':
      return (
        <select id={id} style={box} value={str} onChange={(e) => onChange(e.target.value || undefined)}>
          <option value="">—</option>
          {(def.options ?? []).map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      )
    case 'multiSelect': {
      const selected = new Set(Array.isArray(value) ? value.map(String) : [])
      return (
        <div id={id} style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {(def.options ?? []).map((o) => {
            const on = selected.has(o.value)
            return (
              <button
                key={o.value}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  const next = new Set(selected)
                  if (on) next.delete(o.value)
                  else next.add(o.value)
                  onChange([...next])
                }}
                style={{
                  ...box,
                  width: 'auto',
                  cursor: 'pointer',
                  background: on ? 'var(--theme-success-100, var(--theme-elevation-100))' : box.background,
                  borderColor: on ? 'var(--theme-success-500, var(--theme-elevation-400))' : 'var(--theme-elevation-150)',
                }}
              >
                {on ? '✓ ' : ''}
                {o.label}
              </button>
            )
          })}
        </div>
      )
    }
    case 'pairs':
      return <PairsInput id={id} value={value} onChange={onChange} />
    case 'date':
      return <input id={id} type="date" style={box} value={str.slice(0, 10)} onChange={(e) => onChange(e.target.value || undefined)} />
    case 'url':
      return <input id={id} type="url" inputMode="url" style={box} value={str} placeholder="https://" onChange={(e) => onChange(e.target.value)} />
    case 'email':
      return <input id={id} type="email" inputMode="email" style={box} value={str} onChange={(e) => onChange(e.target.value)} />
    default:
      return <input id={id} type="text" style={box} value={str} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
  }
}

/**
 * Editor for a specs field: one line per "name: value" pair (Color: Red, Memory: 128 GB), with
 * buttons to add and remove lines. Half-filled lines are kept while typing; the server refuses
 * a line that has a name without a value (or the other way round) on save.
 */
function PairsInput({ id, value, onChange }: { id: string; value: unknown; onChange: (v: unknown) => void }) {
  const rows: Pair[] = Array.isArray(value)
    ? value.map((r) => ({
        name: typeof (r as Pair)?.name === 'string' ? (r as Pair).name : '',
        value: typeof (r as Pair)?.value === 'string' ? (r as Pair).value : '',
      }))
    : []
  const update = (next: Pair[]) => onChange(next.length ? next : undefined)
  const edit = (i: number, patch: Partial<Pair>) => update(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)))
  const small: React.CSSProperties = { ...box, width: 'auto', cursor: 'pointer', padding: '10px 14px' }
  return (
    <div id={id} style={{ display: 'grid', gap: 8 }}>
      {rows.map((row, i) => (
        <div key={i} style={{ display: 'grid', gap: 8, gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 3fr) auto' }}>
          <input
            type="text"
            style={box}
            value={row.name}
            maxLength={60}
            placeholder="Name / 名称"
            aria-label={`Name ${i + 1}`}
            onChange={(e) => edit(i, { name: e.target.value })}
          />
          <input
            type="text"
            style={box}
            value={row.value}
            maxLength={200}
            placeholder="Value / 值"
            aria-label={`Value ${i + 1}`}
            onChange={(e) => edit(i, { value: e.target.value })}
          />
          <button type="button" style={small} aria-label={`Remove line ${i + 1}`} onClick={() => update(rows.filter((_, j) => j !== i))}>
            ✕
          </button>
        </div>
      ))}
      <div>
        <button type="button" style={small} disabled={rows.length >= 30} onClick={() => update([...rows, { name: '', value: '' }])}>
          + Add a line / 添加一行
        </button>
      </div>
    </div>
  )
}
