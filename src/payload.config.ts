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
import { Users } from './collections/Users'
import { createSite } from './globals/Site'
import { databaseAdapter } from './lib/db'
import { emailAdapter } from './lib/email'
import { odyssey } from './odyssey'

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
  collections: [
    createListings(odyssey.listingFieldTypes),
    createListingTypes(odyssey.listingFieldTypes),
    Categories,
    createPages(odyssey.blocks),
    Inquiries,
    Media,
    Users,
    ...odyssey.collections,
  ],
  globals: [createSite(odyssey.themes), ...odyssey.globals],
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
