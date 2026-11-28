import type { GlobalConfig } from 'payload'
import { anyone, isAdmin } from '@/access'
import { t } from '@/lib/i18n'
import type { ThemeManifest } from '@/themes/manifest'

/**
 * Site-wide settings. MVP is single-site, so this is a Payload global.
 * Multi-site later: move these fields to a `sites` collection with @payloadcms/plugin-multi-tenant
 * (see docs/TECH-PLAN.md §6).
 */
export const createSite = (themes: ThemeManifest[]): GlobalConfig => ({
  slug: 'site',
  label: t('Site settings', '站点设置'),
  admin: { group: t('Settings', '设置') },
  access: { read: anyone, update: isAdmin },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: t('General', '基本信息'),
          fields: [
            { name: 'name', type: 'text', required: true, defaultValue: 'My Business', label: t('Site name', '站点名称') },
            { name: 'tagline', type: 'text', label: t('Tagline', '标语') },
            { name: 'logo', type: 'upload', relationTo: 'media', label: t('Logo', 'Logo') },
            {
              name: 'siteUrl',
              type: 'text',
              label: t('Public URL', '站点网址'),
              admin: { description: t('Used for sitemap and social cards. Falls back to PUBLIC_URL.', '用于 sitemap 和社交分享卡片，留空则使用 PUBLIC_URL。') },
            },
          ],
        },
        {
          label: t('Appearance', '外观'),
          fields: [
            {
              name: 'theme',
              type: 'select',
              required: true,
              defaultValue: themes[0]?.id,
              options: themes.map((th) => ({ label: th.label, value: th.id })),
              label: t('Theme', '主题'),
            },
            {
              name: 'accentColor',
              type: 'text',
              label: t('Accent color', '强调色'),
              admin: { description: t('Hex value, e.g. #1f4d3a', '十六进制颜色，例如 #1f4d3a') },
              validate: (v: unknown) => !v || /^#[0-9a-fA-F]{6}$/.test(String(v)) || 'Use a hex color like #1f4d3a',
            },
            {
              name: 'navigation',
              type: 'array',
              label: t('Main menu', '主导航'),
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'label', type: 'text', required: true, label: t('Label', '文字') },
                    { name: 'href', type: 'text', required: true, label: t('Link', '链接') },
                  ],
                },
              ],
            },
            { name: 'footerText', type: 'textarea', label: t('Footer text', '页脚文字') },
          ],
        },
        {
          label: t('Contact', '联系方式'),
          fields: [
            { name: 'email', type: 'email', label: t('Public email', '公开邮箱') },
            { name: 'phone', type: 'text', label: t('Phone', '电话') },
            { name: 'address', type: 'textarea', label: t('Address', '地址') },
            {
              name: 'social',
              type: 'array',
              label: t('Social links', '社交媒体'),
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'platform',
                      type: 'select',
                      required: true,
                      options: ['instagram', 'facebook', 'x', 'linkedin', 'youtube', 'tiktok', 'pinterest', 'whatsapp'],
                    },
                    { name: 'url', type: 'text', required: true },
                  ],
                },
              ],
            },
            {
              name: 'inquiryRecipients',
              type: 'text',
              label: t('Send new inquiries to', '新询盘通知邮箱'),
              admin: { description: t('Comma-separated emails. Requires SMTP settings.', '多个邮箱用逗号分隔，需要配置 SMTP。') },
            },
          ],
        },
        {
          label: t('SEO', 'SEO'),
          fields: [
            { name: 'metaTitle', type: 'text', label: t('Default title', '默认标题') },
            { name: 'metaDescription', type: 'textarea', label: t('Default description', '默认描述') },
            { name: 'ogImage', type: 'upload', relationTo: 'media', label: t('Default social image', '默认分享图') },
          ],
        },
      ],
    },
  ],
})
