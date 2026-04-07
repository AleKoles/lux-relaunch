import React from 'react'
import { RenderLayouts as UIRenderLayouts } from '@luxmedien/ui/blocks/render-layouts'
import type { RenderLayoutsProps } from '@luxmedien/ui/blocks/render-layouts'
import JobListWrapper from './blocks/JobListWrapper'

const globalBlockMap = {
  jobList: JobListWrapper,
  // Future server-side data-fetching wrappers go here
}

type AppRenderLayoutsProps = Pick<RenderLayoutsProps, 'blocks' | 'components'>

export default function AppRenderLayouts({ blocks, components }: AppRenderLayoutsProps) {
  if (!blocks || blocks.length === 0) return null

  return (
    <UIRenderLayouts
      blocks={blocks}
      components={components}
      blockMap={globalBlockMap}
    />
  )
}
