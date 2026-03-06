import { getPayload } from 'payload'
import { seedContactForm } from '@luxmedien/payload-core'
import config from '@payload-config'
import { headers } from 'next/headers'

export const maxDuration = 60

export async function POST(): Promise<Response> {
  const payload = await getPayload({ config })
  const requestHeaders = await headers()

  const { user } = await payload.auth({ headers: requestHeaders })

  if (!user || !(user as { roles?: string[] }).roles?.includes('admin')) {
    return new Response('Action forbidden.', { status: 403 })
  }

  try {
    await seedContactForm({ payload })
    return Response.json({ success: true })
  } catch (e) {
    payload.logger.error({ err: e, message: 'Error seeding contact form' })
    return new Response('Error seeding contact form.', { status: 500 })
  }
}
