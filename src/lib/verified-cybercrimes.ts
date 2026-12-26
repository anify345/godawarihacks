import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'
import { verifiedDirectoryTag } from './cybercrime-fields'

export const getVerifiedCybercrimes = unstable_cache(async () => {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'verified-cybercrimes',
    overrideAccess: false,
    draft: false,
    where: { _status: { equals: 'published' } },
    depth: 0,
    pagination: false,
    sort: '-createdAt',
    select: { title: true, category: true, summary: true, sourceName: true, sourceUrl: true },
  })
  return docs
}, [verifiedDirectoryTag], { tags: [verifiedDirectoryTag] })
