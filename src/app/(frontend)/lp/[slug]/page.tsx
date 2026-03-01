import type { Metadata } from 'next'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { draftMode } from 'next/headers'
import React, { cache } from 'react'
import { generateMeta } from '../../../../utilities/generateMeta.js'
import PageClient from './page.client.js'

export async function generateStaticParams() {
  const payload = await getPayload({ config: configPromise })
  const landingPages = await payload.find({
    collection: 'landing-pages',
    draft: false,
    limit: 1000,
    overrideAccess: false,
    pagination: false,
    select: { slug: true },
  })
  return landingPages.docs.map(({ slug }) => ({ slug }))
}

type Args = {
  params: Promise<{ slug?: string }>
}

export default async function LandingPage({ params: paramsPromise }: Args) {
  const { slug = '' } = await paramsPromise
  const page = await queryLandingPageBySlug({ slug })

  if (!page) return null

  return (
    <main>
      <PageClient />
    </main>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { slug = '' } = await paramsPromise
  const page = await queryLandingPageBySlug({ slug })
  const meta = await generateMeta({ doc: page })
  return { ...meta, robots: { index: false, follow: false } }
}

const queryLandingPageBySlug = cache(async ({ slug }: { slug: string }) => {
  const { isEnabled: draft } = await draftMode()
  const payload = await getPayload({ config: configPromise })
  const result = await payload.find({
    collection: 'landing-pages',
    draft,
    limit: 1,
    pagination: false,
    overrideAccess: draft,
    where: { slug: { equals: slug } },
  })
  return result.docs?.[0] || null
})
