import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { en } from '@payloadcms/translations/languages/en'
import { zh } from '@payloadcms/translations/languages/zh'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Categories } from './collections/Categories'
import { Inquiries } from './collections/Inquiries'
import { createListings } from './collections/Listings'
import { createListingTypes } from './collections/ListingTypes'
import { Media } from './collections/Media'
import { createPages } from './collections/Pages'
import { Spotlights } from './collections/Spotlights'
import { TeamMembers } from './collections/TeamMembers'
import { createBranches } from './collections/Branches'
import { Users } from './collections/Users'
import { createSite } from './globals/Site'
import { DEFAULT_LOCALE, LOCALE_META, SUPPORTED_LOCALES } from './i18n/config'
import { databaseAdapter } from './lib/db'
import { emailAdapter } from './lib/email'
import { odyssey } from './odyssey'
import { portabilityEndpoints } from './portability/endpoints'
import { onInit } from './lib/on-init'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

if (!process.env.PAYLOAD_SECRET && process.env.NODE_ENV === 'production') {
  throw new Error('PAYLOAD_SECRET must be set in production')
}

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: ' · OdysseyStoa' },
  },
  i18n: {
    supportedLanguages: { en, zh },
    fallbackLanguage: 'en',
  },
  // Content languages. The list is part of the database schema; each site enables a subset in
  // Site settings, and DEFAULT_LOCALE (deploy-time) is the language others fall back to.
  localization: {
    locales: SUPPORTED_LOCALES.map((code) => ({ code, label: LOCALE_META[code].label })),
    defaultLocale: DEFAULT_LOCALE,
    fallback: true,
  },
  collections: [
    createListings(odyssey.listingFieldTypes),
    createListingTypes(odyssey.listingFieldTypes),
    Categories,
    createPages(odyssey.blocks),
    Spotlights,
    TeamMembers,
    createBranches(odyssey.themes),
    Inquiries,
    Media,
    Users,
    ...odyssey.collections,
  ],
  globals: [createSite(odyssey.themes, odyssey.defaultTheme), ...odyssey.globals],
  endpoints: portabilityEndpoints,
  onInit,
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || 'dev-only-insecure-secret',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: databaseAdapter(dirname),
  email: emailAdapter(),
  sharp,
  plugins: [
    seoPlugin({
      collections: ['listings', 'pages'],
      uploadsCollection: 'media',
      tabbedUI: false,
      generateTitle: ({ doc }) => (doc as { title?: string })?.title ?? '',
      generateDescription: ({ doc }) => (doc as { summary?: string })?.summary ?? '',
    }),
    ...odyssey.plugins,
  ],
})
