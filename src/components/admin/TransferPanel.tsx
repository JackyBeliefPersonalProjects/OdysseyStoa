'use client'

import { Button, toast } from '@payloadcms/ui'
import { useState } from 'react'

const text = {
  en: {
    intro: 'Move this whole site to another server, or keep a copy on your computer. The file holds every member, page, picture and video in every language. Login accounts are never included: create them again on the new site.',
    exportTitle: '1. Export this site',
    exportHint: 'Downloads one file (.ostoa). Keep it private.',
    withInquiries: 'Also include messages from visitors (personal data)',
    passphrase: 'Passphrase',
    passExport: 'Optional: locks the file. Required when messages are included. Without it nobody can open the file, so store it safely.',
    passNeeded: 'Set a passphrase to include messages from visitors.',
    exportBtn: 'Download the whole site',
    exporting: 'Preparing the file…',
    exported: 'Downloaded',
    importTitle: '2. Import into this site',
    importHint: 'Choose a file exported from an OdysseyStoa site.',
    file: 'File (.ostoa or .ostoa.enc)',
    passImport: 'Passphrase, if the file was locked',
    emptySite: 'This site is empty: the file will be loaded as is.',
    replaceWarn: 'This site already has content. Importing REPLACES all of it (members, pages, pictures, settings) with what is in the file. This cannot be undone.',
    backupYes: 'An encrypted backup of the current content is taken first and kept on the server.',
    backupNo: 'Automatic backups are not set up on this server (no BACKUP_PASSPHRASE), so no copy is taken first. Export this site above before you import.',
    confirmLabel: 'Type REPLACE to confirm',
    alsoInquiries: 'Also load the messages from visitors in the file',
    importBtn: 'Import',
    importing: 'Importing… this can take a few minutes. Keep this page open.',
    chooseFile: 'Choose a file first.',
    done: 'Import finished',
    created: 'Loaded',
    warnings: 'Warnings',
    safety: 'Backup taken before the import',
    failed: 'That did not work',
    next: 'Open the website to check it. If this is a new server, create the shop owner account under Users.',
  },
  zh: {
    intro: '把整个网站搬到另一台服务器，或者在自己电脑上留一份。文件里有所有会员、页面、图片和视频，包含每种语言。登录账号不会包含在内，到新站后需要重新创建。',
    exportTitle: '1. 导出本站',
    exportHint: '会下载一个文件（.ostoa）。请妥善保管，不要外传。',
    withInquiries: '同时包含访客留言（含个人信息）',
    passphrase: '口令',
    passExport: '可选：给文件加密。包含访客留言时必须填写。没有口令谁也打不开这个文件，请保存好。',
    passNeeded: '要包含访客留言，必须先设置口令。',
    exportBtn: '下载整站文件',
    exporting: '正在准备文件…',
    exported: '已下载',
    importTitle: '2. 导入到本站',
    importHint: '选择一个从 OdysseyStoa 网站导出的文件。',
    file: '文件（.ostoa 或 .ostoa.enc）',
    passImport: '口令（文件加密过才需要）',
    emptySite: '本站目前是空的，文件内容会直接载入。',
    replaceWarn: '本站已经有内容。导入会用文件里的内容【替换】现有的全部内容（会员、页面、图片、设置），无法撤销。',
    backupYes: '导入前会先给现有内容做一份加密备份，保存在服务器上。',
    backupNo: '这台服务器没有配置自动备份（未设置 BACKUP_PASSPHRASE），导入前不会自动留底。请先用上面的按钮导出本站，再导入。',
    confirmLabel: '请输入 REPLACE 确认',
    alsoInquiries: '同时载入文件里的访客留言',
    importBtn: '开始导入',
    importing: '正在导入…可能需要几分钟，请不要关闭本页。',
    chooseFile: '请先选择文件。',
    done: '导入完成',
    created: '已载入',
    warnings: '提示',
    safety: '导入前已做的备份',
    failed: '操作没有成功',
    next: '请打开网站检查一下。如果这是一台新服务器，记得到「用户」里创建店主账号。',
  },
}

interface Report {
  created?: Record<string, number>
  globals?: string[]
  warnings?: string[]
  safetyBackup?: string | null
  error?: string
}

const box: React.CSSProperties = { border: '1px solid var(--theme-elevation-150)', borderRadius: 12, padding: '18px 20px', display: 'grid', gap: 12, marginTop: 20 }
const input: React.CSSProperties = {
  width: '100%',
  padding: '10px 12px',
  fontSize: 16,
  borderRadius: 'var(--style-radius-s, 4px)',
  border: '1px solid var(--theme-elevation-150)',
  background: 'var(--theme-input-bg, var(--theme-elevation-0))',
  color: 'var(--theme-text)',
}
const hint: React.CSSProperties = { fontSize: 13, opacity: 0.8, margin: 0 }
const warn: React.CSSProperties = { margin: 0, padding: '10px 12px', borderRadius: 8, border: '1px solid var(--theme-warning-500, #b26b00)', fontSize: 14 }

export function TransferPanel({
  language,
  apiRoute,
  siteIsEmpty,
  canBackup,
}: {
  language: 'en' | 'zh'
  apiRoute: string
  siteIsEmpty: boolean
  canBackup: boolean
}) {
  const s = text[language]
  const [withInquiries, setWithInquiries] = useState(false)
  const [exportPass, setExportPass] = useState('')
  const [exporting, setExporting] = useState(false)

  const [file, setFile] = useState<File | null>(null)
  const [importPass, setImportPass] = useState('')
  const [loadInquiries, setLoadInquiries] = useState(false)
  const [confirm, setConfirm] = useState('')
  const [importing, setImporting] = useState(false)
  const [report, setReport] = useState<Report | null>(null)

  const doExport = async () => {
    if (withInquiries && !exportPass) return void toast.error(s.passNeeded)
    setExporting(true)
    try {
      const res = await fetch(`${apiRoute}/odyssey/export`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ private: withInquiries, passphrase: exportPass || undefined }),
      })
      if (!res.ok) throw new Error(((await res.json().catch(() => ({}))) as Report).error || String(res.status))
      const name = /filename="([^"]+)"/.exec(res.headers.get('Content-Disposition') ?? '')?.[1] ?? 'site.ostoa'
      const url = URL.createObjectURL(await res.blob())
      const a = document.createElement('a')
      a.href = url
      a.download = name
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
      toast.success(`${s.exported}: ${name}`)
    } catch (e) {
      toast.error(`${s.failed}: ${(e as Error).message}`)
    } finally {
      setExporting(false)
    }
  }

  const doImport = async () => {
    if (!file) return void toast.error(s.chooseFile)
    setImporting(true)
    setReport(null)
    try {
      const form = new FormData()
      form.set('file', file)
      if (importPass) form.set('passphrase', importPass)
      if (!siteIsEmpty) {
        form.set('replace', '1')
        form.set('backupFirst', '1')
      }
      if (loadInquiries) form.set('private', '1')
      const res = await fetch(`${apiRoute}/odyssey/import`, { method: 'POST', credentials: 'include', body: form })
      const data = (await res.json().catch(() => ({}))) as Report
      if (!res.ok) throw new Error(data.error || String(res.status))
      setReport(data)
      toast.success(s.done)
    } catch (e) {
      setReport({ error: (e as Error).message })
      toast.error(`${s.failed}: ${(e as Error).message}`)
    } finally {
      setImporting(false)
    }
  }

  const confirmed = siteIsEmpty || confirm.trim().toUpperCase() === 'REPLACE'
  return (
    <div>
      <p style={{ margin: 0, maxWidth: 720 }}>{s.intro}</p>

      <section style={box}>
        <h2 style={{ margin: 0, fontSize: 20 }}>{s.exportTitle}</h2>
        <p style={hint}>{s.exportHint}</p>
        <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <input type="checkbox" checked={withInquiries} onChange={(e) => setWithInquiries(e.target.checked)} />
          {s.withInquiries}
        </label>
        <label style={{ display: 'grid', gap: 4 }}>
          {s.passphrase}
          <input type="password" autoComplete="new-password" style={input} value={exportPass} onChange={(e) => setExportPass(e.target.value)} />
          <span style={hint}>{s.passExport}</span>
        </label>
        <div>
          <Button buttonStyle="primary" size="large" margin={false} disabled={exporting} onClick={() => void doExport()}>
            {exporting ? s.exporting : `↓ ${s.exportBtn}`}
          </Button>
        </div>
      </section>

      <section style={box}>
        <h2 style={{ margin: 0, fontSize: 20 }}>{s.importTitle}</h2>
        <p style={hint}>{s.importHint}</p>
        <label style={{ display: 'grid', gap: 4 }}>
          {s.file}
          <input type="file" accept=".ostoa,.enc" style={input} onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        </label>
        <label style={{ display: 'grid', gap: 4 }}>
          {s.passImport}
          <input type="password" autoComplete="off" style={input} value={importPass} onChange={(e) => setImportPass(e.target.value)} />
        </label>
        <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <input type="checkbox" checked={loadInquiries} onChange={(e) => setLoadInquiries(e.target.checked)} />
          {s.alsoInquiries}
        </label>
        {siteIsEmpty ? (
          <p style={hint}>{s.emptySite}</p>
        ) : (
          <>
            <p style={warn} role="alert">
              ⚠ {s.replaceWarn}
            </p>
            <p style={canBackup ? hint : warn}>{canBackup ? s.backupYes : s.backupNo}</p>
            <label style={{ display: 'grid', gap: 4 }}>
              {s.confirmLabel}
              <input type="text" style={{ ...input, maxWidth: 240 }} value={confirm} onChange={(e) => setConfirm(e.target.value)} />
            </label>
          </>
        )}
        <div>
          <Button buttonStyle="primary" size="large" margin={false} disabled={importing || !file || !confirmed} onClick={() => void doImport()}>
            {importing ? s.importing : `↑ ${s.importBtn}`}
          </Button>
        </div>
        {report?.error && (
          <p style={warn} role="alert">
            {s.failed}: {report.error}
          </p>
        )}
        {report && !report.error && (
          <div style={{ ...box, marginTop: 0, borderColor: 'var(--theme-success-500)' }} role="status">
            <strong>✓ {s.done}</strong>
            <span>
              {s.created}:{' '}
              {Object.entries(report.created ?? {})
                .filter(([, n]) => n > 0)
                .map(([slug, n]) => `${slug} ${n}`)
                .join(' · ') || '—'}
            </span>
            {report.safetyBackup && (
              <span>
                {s.safety}: <code>{report.safetyBackup}</code>
              </span>
            )}
            {!!report.warnings?.length && (
              <span>
                {s.warnings}: {report.warnings.join('; ')}
              </span>
            )}
            <span style={hint}>{s.next}</span>
          </div>
        )}
      </section>
    </div>
  )
}
