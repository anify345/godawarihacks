import { revalidatePath, revalidateTag } from 'next/cache'
import type { CollectionConfig } from 'payload'
import { crimeCategories, verifiedDirectoryTag } from '../lib/cybercrime-fields'
import { staffOnly } from './UserAllegations'

function refreshDirectory() {
  try {
    revalidateTag(verifiedDirectoryTag, { expire: 0 })
    revalidatePath('/cybercrimes')
  } catch (error) {
    // CLI writes run outside a Next request and cannot invalidate its cache.
    if (!(error instanceof Error) || !error.message.includes('static generation store missing')) throw error
    console.warn('Cybercrime directory cache cannot be invalidated outside the Next runtime.')
  }
}

export const VerifiedCybercrimes: CollectionConfig = {
  slug: 'verified-cybercrimes',
  labels: { singular: 'Verified cybercrime', plural: 'Verified cybercrimes' },
  admin: { group: 'Cybercrime directory', useAsTitle: 'title', defaultColumns: ['title', 'category', '_status', 'updatedAt'] },
  access: {
    read: (args) => staffOnly(args) === true ? true : { _status: { equals: 'published' } },
    readVersions: staffOnly,
    create: staffOnly,
    update: staffOnly,
    delete: staffOnly,
  },
  versions: { drafts: true },
  hooks: {
    afterChange: [({ doc }) => { refreshDirectory(); return doc }],
    afterDelete: [({ doc }) => { refreshDirectory(); return doc }],
  },
  fields: [
    { name: 'title', type: 'text', required: true, maxLength: 120 },
    { name: 'category', type: 'select', required: true, options: [...crimeCategories] },
    { name: 'summary', type: 'textarea', required: true, maxLength: 1200, admin: { description: 'Write a redacted public summary supported by the source. Do not include personal information, private evidence, or unsupported allegations.' } },
    { name: 'sourceName', type: 'text', required: true, maxLength: 100, admin: { description: 'Name of the public authority or other reliable public source that supports the summary.' } },
    {
      name: 'sourceUrl', type: 'text', required: true, maxLength: 600,
      validate: (value: unknown) => {
        try {
          if (typeof value !== 'string' || value.length > 600) return 'Enter a public HTTPS source URL (up to 600 characters).'
          const url = new URL(value)
          if (url.protocol === 'https:' && !url.username && !url.password) return true
        } catch { /* Return a validation message. */ }
        return 'Enter a public HTTPS source URL without embedded credentials.'
      },
    },
  ],
}
