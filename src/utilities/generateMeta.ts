import type { Metadata } from 'next'
import { mergeOpenGraph } from './mergeOpenGraph.js'
import { getServerSideURL } from './getURL.js'
import { getCachedGlobal } from './getGlobals.js'

const getImageURL = (image?: any) => {
  const serverUrl = getServerSideURL()
  let url = serverUrl + '/website-template-OG.webp'

  if (image && typeof image === 'object' && 'url' in image) {
    const ogUrl = image.sizes?.og?.url
    url = ogUrl ? serverUrl + ogUrl : serverUrl + image.url
  }

  return url
}

export const generateMeta = async (args: { doc: any | null }): Promise<Metadata> => {
  const { doc } = args

  const ogImage = getImageURL(doc?.meta?.image)

  const configuration = (await getCachedGlobal('configuration', 0)()) as any
  const companyName = configuration?.company
  const siteName = companyName || process.env.SITE_NAME || 'My Site'

  const metaTitle = doc?.meta?.title
  const title = metaTitle
    ? metaTitle.endsWith(` | ${siteName}`)
      ? metaTitle
      : metaTitle + ' | ' + siteName
    : siteName

  return {
    description: doc?.meta?.description,
    openGraph: mergeOpenGraph({
      description: doc?.meta?.description || '',
      images: ogImage ? [{ url: ogImage }] : undefined,
      title,
      url: Array.isArray(doc?.slug) ? doc?.slug.join('/') : '/',
    }),
    title,
  }
}
