import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { unstable_cache } from 'next/cache'

export interface PageTreeNode {
  id: string | number
  title: string
  slug?: string | null
  breadcrumbs?: Array<{ url?: string | null; label?: string | null }>
  children: PageTreeNode[]
  [key: string]: unknown
}

interface PageMenuItem {
  id: string | number
  title?: string | null
  slug?: string | null
  parent?: { id: string | number } | string | number | null
  menuindex?: number | null
  breadcrumbs?: Array<{ url?: string | null; label?: string | null }>
}

async function getPagesMenu() {
  const payload = await getPayload({ config: configPromise })

  const pages = await payload.find({
    collection: 'pages',
    limit: 1000,
    depth: 1,
    where: {
      hidden: {
        not_equals: true,
      },
    },
  })

  return buildPagesTree(pages.docs as PageMenuItem[])
}

const buildPagesTree = (items: PageMenuItem[], parentId: number | null = null): PageTreeNode[] => {
  const result: PageTreeNode[] = []

  items
    .sort((a, b) => (a.menuindex || 0) - (b.menuindex || 0))
    .filter((item) => {
      const itemParentId =
        typeof item.parent === 'object' && item.parent !== null ? item.parent.id : item.parent
      return itemParentId === parentId
    })
    .forEach((item) => {
      const children = buildPagesTree(items, typeof item.id === 'number' ? item.id : null)
      result.push({
        ...item,
        id: item.id,
        title: item.title ?? '',
        children,
      })
    })

  return result
}

/**
 * Returns a cached function to get pages menu tree with children, filtered by hidden field
 */
export const getCachedPagesMenu = () =>
  unstable_cache(async () => getPagesMenu(), ['pages-menu'], {
    tags: ['pages-menu'],
  })
