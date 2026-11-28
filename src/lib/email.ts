import { nodemailerAdapter } from '@payloadcms/email-nodemailer'

/** SMTP when SMTP_HOST is set; otherwise Payload logs emails to the console. */
export const emailAdapter = () => {
  if (!process.env.SMTP_HOST) return undefined
  return nodemailerAdapter({
    defaultFromAddress: process.env.SMTP_FROM_ADDRESS || 'no-reply@example.com',
    defaultFromName: process.env.SMTP_FROM_NAME || 'OdysseyStoa',
    transportOptions: {
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === 'true',
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    },
  })
}
