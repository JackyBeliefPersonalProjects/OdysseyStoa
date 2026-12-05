import type { CollectionConfig, Field, Plugin } from 'payload'
import { t } from '@/lib/i18n'

/** True when this deployment runs the matchmaking pack (read when the config is built). */
const isMatchmaking = () => process.env.ODYSSEY_PACK === 'matchmaking'

/** Listing fields a matchmaking owner never needs: one kind of entry, no categories, one address. */
const HIDDEN_FOR_MEMBERS = new Set(['listingType', 'categories', 'branches'])

/**
 * Collections a matchmaking site does not use, left out of the admin for everyone, admins
 * included: one address, one kind of entry, no team section on any page, and no message form
 * (visitors use the contact buttons), so nothing would ever arrive in Inquiries. The data and the
 * API stay; to bring one back, remove it from this list.
 */
const UNUSED_MENU = new Set(['branches', 'categories', 'team-members', 'inquiries'])

/** A short video on a listing (a member's intro clip). Shown only in the matchmaking admin. */
export const videoField: Field = {
  name: 'video',
  type: 'upload',
  relationTo: 'media',
  label: t('Video', '视频'),
  admin: {
    hidden: !isMatchmaking(),
    description: t('Optional short clip: MP4, WebM or MOV.', '可选的短视频：MP4、WebM 或 MOV。'),
  },
  filterOptions: { mimeType: { contains: 'video' } },
}

const withListingChanges = (collection: CollectionConfig): CollectionConfig => {
  const fields: Field[] = collection.fields.map((field) => {
    if (!isMatchmaking() || !('name' in field) || !HIDDEN_FOR_MEMBERS.has(field.name)) return field
    const hidden = { ...field, admin: { ...field.admin, hidden: true } } as Field
    if (field.name !== 'listingType') return hidden
    // Hidden but still required: new members get the "members" type (else the first type).
    return {
      ...hidden,
      defaultValue: async ({
        req,
      }: {
        req: {
          payload: {
            find: (a: object) => Promise<{ docs: { id: number | string; slug?: string | null }[] }>
          }
        }
      }) => {
        const { docs } = await req.payload.find({
          collection: 'listing-types',
          limit: 20,
          depth: 0,
          sort: 'createdAt',
        })
        return (docs.find((d) => d.slug === 'members') ?? docs[0])?.id
      },
    } as Field
  })
  const at = fields.findIndex((f) => 'name' in f && f.name === 'gallery')
  fields.splice(at >= 0 ? at : fields.length, 0, videoField)
  return { ...collection, fields }
}

/**
 * Member admin for the matchmaking pack: a video upload on every listing (the schema is shared by
 * all packs, the field only shows here), video files allowed in Media, and the type, categories
 * and branches pickers hidden because a matchmaking site has one kind of entry and one address.
 */
export const memberAdmin: Plugin = (config) => ({
  ...config,
  collections: (config.collections ?? []).map((collection) => {
    if (collection.slug === 'listings') return withListingChanges(collection)
    if (isMatchmaking() && UNUSED_MENU.has(collection.slug)) {
      return { ...collection, admin: { ...collection.admin, hidden: true } }
    }
    // Spotlights can be limited to branches; with a single address that picker is noise.
    if (isMatchmaking() && collection.slug === 'spotlights') {
      return {
        ...collection,
        fields: collection.fields.map((field) =>
          'name' in field && field.name === 'branches'
            ? ({ ...field, admin: { ...field.admin, hidden: true } } as Field)
            : field,
        ),
      }
    }
    if (
      collection.slug === 'media' &&
      collection.upload &&
      typeof collection.upload === 'object' &&
      isMatchmaking()
    ) {
      const mimeTypes = [
        ...(collection.upload.mimeTypes ?? []),
        'video/mp4',
        'video/webm',
        'video/quicktime',
      ]
      return { ...collection, upload: { ...collection.upload, mimeTypes } }
    }
    return collection
  }),
})
