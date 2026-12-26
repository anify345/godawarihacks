'use server'

import config from '@payload-config'
import { headers } from 'next/headers'
import { getPayload } from 'payload'
import { intakePermission } from '@/collections/UserAllegations'
import { crimeCategories } from '@/lib/cybercrime-fields'

export type ReportResult = { status: 'idle' | 'error' | 'success'; message: string }

export async function submitAllegation(_previous: ReportResult, form: FormData): Promise<ReportResult> {
  const field = (key: string) => {
    const values = form.getAll(key)
    return values.length === 1 && typeof values[0] === 'string' ? values[0].trim() : ''
  }
  const title = field('title'), description = field('description')
  const category = crimeCategories.find((value) => value === field('category'))
  if (title.length < 5 || title.length > 120 || description.length < 20 || description.length > 2000 || !category || field('consent') !== 'yes' || field('website')) {
    return { status: 'error', message: 'Check the title, category, description, and privacy confirmation, then try again.' }
  }
  try {
    const payload = await getPayload({ config })
    const { user } = await payload.auth({ headers: await headers() })
    await payload.create({
      collection: 'user-allegations', data: { title, category, description, reviewState: 'pending' },
      overrideAccess: false, user: user ?? undefined,
      context: { intakePermission }, depth: 0,
    })
    return { status: 'success', message: 'Your report was sent privately to Lekha admins for review. It has not been published or sent to police.' }
  } catch {
    return { status: 'error', message: 'We couldn’t save your report right now. Please try again.' }
  }
}
