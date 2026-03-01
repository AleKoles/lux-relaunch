import type { Metadata } from 'next/types'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'
import PageClient from './page.client'
import { getTranslations } from 'next-intl/server'
import { generateMeta } from '../../../utilities/generateMeta'
import { Search } from '@luxmedien/ui/search'
import { CollectionArchive } from '@luxmedien/ui/collection-archive'
import type { CardPostData } from '@luxmedien/ui/collection-archive'

type Args = {
  searchParams: Promise<{ q: string }>
}

export default async function Page({ searchParams: searchParamsPromise }: Args) {
  const { q: query } = await searchParamsPromise
  const t = await getTranslations()
  const payload = await getPayload({ config: configPromise })

  const posts = await payload.find({
    collection: 'search',
    depth: 1,
    limit: 12,
    select: { title: true, slug: true, categories: true, meta: true },
    pagination: false,
    ...(query
      ? {
          where: {
            or: [
              { title: { like: query } },
              { 'meta.description': { like: query } },
              { 'meta.title': { like: query } },
              { slug: { like: query } },
            ],
          },
        }
      : {}),
  })

  return (
    <div className="pt-24 pb-24">
      <PageClient />
      <div className="container mb-16">
        <div className="prose dark:prose-invert max-w-none text-center">
          <h1 className="mb-8 lg:mb-16">{t('search')}</h1>

          <div className="max-w-200 mx-auto">
            <Search />
          </div>
        </div>
      </div>

      {posts.totalDocs > 0 ? (
        <CollectionArchive posts={posts.docs as CardPostData[]} />
      ) : (
        <div className="container">{t('noResultsFound')}.</div>
      )}
    </div>
  )
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations()
  return generateMeta({ doc: { meta: { title: t('search') } } as any })
}
