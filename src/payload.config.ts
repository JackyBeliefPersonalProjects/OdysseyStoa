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
import { createWording } from './globals/Wording'
import { DEFAULT_LOCALE, LOCALE_META, SUPPORTED_LOCALES } from './i18n/config'
import { databaseAdapter } from './lib/db'
import { emailAdapter } from './lib/email'
import { odyssey } from './odyssey'
import { portabilityEndpoints } from './portability/endpoints'
import { onInit } from './lib/on-init'
import { activePack } from './packs'
import { seoForAdminsOnly } from './lib/seo-admin-only'
import { healthEndpoint } from './lib/ops'
import { siteEditEndpoints } from './lib/site-edit'
import { payloadSecret } from './lib/secret'
import { MAX_UPLOAD_BYTES } from './collections/Media'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

// Throws in production when PAYLOAD_SECRET is missing, "change-me" or too short.
const secret = payloadSecret()

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: ' · OdysseyStoa' },
    components: {
      // Big shortcut buttons for the things a shop owner does every week.
      beforeDashboard: ['@/components/admin/OwnerHome#OwnerHome'],
      // Hides site-builder controls (API, versions, column pickers) from shop owners.
      providers: ['@/components/admin/OwnerChrome#OwnerChrome'],
      // Admins: download the whole site as a file, or load one (/admin/transfer).
      afterNavLinks: ['@/components/admin/TransferNavLink#TransferNavLink'],
      views: {
        transfer: { Component: '@/components/admin/TransferView#TransferView', path: '/transfer', meta: { title: 'Export and import' } },
      },
    },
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
    // Menu order: day-to-day work first, shop info next, the site's structure last.
    createListings(odyssey.listingFieldTypes, activePack.listingLabels),
    Spotlights,
    Inquiries,
    createBranches(odyssey.themes),
    TeamMembers,
    Categories,
    Media,
    createPages(odyssey.blocks),
    createListingTypes(odyssey.listingFieldTypes),
    Users,
    ...odyssey.collections,
  ],
  globals: [createSite(odyssey.themes, odyssey.defaultTheme), createWording(), ...odyssey.globals],
  endpoints: [...portabilityEndpoints, healthEndpoint, ...siteEditEndpoints],
  onInit,
  editor: lexicalEditor(),
  secret,
  // Larger uploads are refused (phone photos are usually 2–8 MB).
  upload: { limits: { fileSize: MAX_UPLOAD_BYTES } },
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
    seoForAdminsOnly,
    ...odyssey.plugins,
  ],
})
