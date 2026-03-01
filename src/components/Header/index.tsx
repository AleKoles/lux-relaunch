import React from 'react'
import { HeaderClient } from '@luxmedien/ui/header'
import { getCachedPagesMenu } from '@/utilities/getPagesMenu'
import { getCachedGlobal } from '@/utilities/getGlobals'

export async function Header() {
  const headerData = await getCachedPagesMenu()()
  const configuration = (await getCachedGlobal('configuration', 1)()) as any
  return <HeaderClient data={headerData} configuration={configuration} />
}
