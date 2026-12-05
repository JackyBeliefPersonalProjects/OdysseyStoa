'use client'

import { FieldLabel, useField } from '@payloadcms/ui'
import type { TextFieldClientComponent } from 'payload'

/**
 * A time picker for "HH:MM" text fields (opening hours), instead of typing the digits. The
 * browser shows its own clock or wheel picker; the stored value stays 24-hour "HH:MM".
 */
export const TimeField: TextFieldClientComponent = ({ field, path }) => {
  const { value, setValue, showError, errorMessage } = useField<string>({ path })
  return (
    <div className="field-type text" style={{ flex: '1 1 140px' }}>
      <FieldLabel label={field.label} path={path} required={field.required} />
      <input
        id={`field-${path.replace(/\./g, '__')}`}
        type="time"
        step={300}
        value={typeof value === 'string' ? value.slice(0, 5) : ''}
        onChange={(e) => setValue(e.target.value)}
        aria-invalid={showError || undefined}
        style={{
          width: '100%',
          padding: '10px 12px',
          fontSize: 16,
          borderRadius: 'var(--style-radius-s, 4px)',
          border: `1px solid ${showError ? 'var(--theme-error-500)' : 'var(--theme-elevation-150)'}`,
          background: 'var(--theme-input-bg, var(--theme-elevation-0))',
          color: 'var(--theme-text)',
        }}
      />
      {showError && errorMessage && (
        <small role="alert" style={{ color: 'var(--theme-error-500)' }}>
          {errorMessage}
        </small>
      )}
    </div>
  )
}
