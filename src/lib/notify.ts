import type { Payload } from 'payload'

type InquiryDoc = { id: string | number; name: string; email: string; phone?: string | null; message: string }

/** Email the merchant about a new inquiry. Never throws: a mail failure must not lose the inquiry. */
export const notifyNewInquiry = async (payload: Payload, inquiry: InquiryDoc) => {
  try {
    const site = await payload.findGlobal({ slug: 'site', depth: 0 })
    const to = (site.inquiryRecipients ?? '')
      .split(',')
      .map((s: string) => s.trim())
      .filter(Boolean)
    if (!to.length) return
    const adminUrl = `${process.env.PUBLIC_URL ?? ''}/admin/collections/inquiries/${inquiry.id}`
    await payload.sendEmail({
      to,
      replyTo: inquiry.email,
      subject: `New inquiry from ${inquiry.name} — ${site.name}`,
      text: [
        `From: ${inquiry.name} <${inquiry.email}>`,
        inquiry.phone ? `Phone: ${inquiry.phone}` : '',
        '',
        inquiry.message,
        '',
        `View in admin: ${adminUrl}`,
      ]
        .filter((l) => l !== null)
        .join('\n'),
    })
  } catch (err) {
    payload.logger.error({ err, msg: 'Failed to send inquiry notification' })
  }
}
