import React from 'react'
import { DefaultHeader } from '@luxmedien/ui/header'
import { getCachedPagesMenu } from '@/utilities/getPagesMenu'
import { getCachedGlobal } from '@/utilities/getGlobals'
import type { Configuration, Media } from '@/payload-types'

function getLogoUrl(logo: Configuration['logoLargeLight'] | Configuration['logoSmallLight']): string {
  if (!logo || typeof logo === 'number') return ''
  return (logo as Media).url ?? ''
}

export async function Header() {
  const headerData = await getCachedPagesMenu()()
  const configuration = await getCachedGlobal('configuration', 1)() as Configuration

  const logoUrl = getLogoUrl(configuration?.logoLargeLight) || getLogoUrl(configuration?.logoSmallLight)

  return (
    <DefaultHeader
      data={headerData}
      logoSrc={logoUrl}
      email={configuration?.email}
      phone={configuration?.phone}
      fax={configuration?.fax}
    />
  )
}
