import type { MetadataRoute } from 'next'
import { BasePayload, getPayload, PaginatedDocs } from 'payload'
import config from '@payload-config'
import { getServerSideURL } from '@/utilities/getURL'
import { Page } from '@/payload-types'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const payload: BasePayload = await getPayload({ config })

  // Fetch all posts
  const pages: PaginatedDocs<Page> = await payload.find({
    collection: 'pages',
    limit: 0,
    where: {},
  })

  // Define the base URL dynamically
  const url: string = getServerSideURL()

  // Return structured sitemap data
  return [
    ...pages.docs.map((page) => ({
      url: `${url}/${page.slug === 'home' ? '' : page.slug}`,
      lastModified: new Date(page.updatedAt),
    })),
  ]
}
