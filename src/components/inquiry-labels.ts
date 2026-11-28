const KEYS = ['name', 'email', 'phone', 'optional', 'message', 'send', 'sending', 'thanks'] as const
export type InquiryLabels = Record<(typeof KEYS)[number], string>

/** Build the inquiry form's labels on the server (the translator is not serializable). */
export const inquiryLabels = (t: (key: string) => string): InquiryLabels =>
  Object.fromEntries(KEYS.map((k) => [k, t(`inquiry.${k}`)])) as InquiryLabels
