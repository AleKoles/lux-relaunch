import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'

export async function GET() {
  try {
    const payload = await getPayload({ config })
    const configuration = await payload.findGlobal({
      slug: 'configuration',
      overrideAccess: true,
    })

    return NextResponse.json({
      street: configuration.street || null,
      houseNumber: configuration.houseNumber || null,
      zipcode: configuration.zipcode || null,
      city: configuration.city || null,
      country: configuration.country || null,
    })
  } catch {
    return NextResponse.json({ error: 'Failed to fetch configuration' }, { status: 500 })
  }
}
