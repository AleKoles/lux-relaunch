import React from 'react'
import { Footer as FooterComponent } from '@luxmedien/ui/footer'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { getTranslations } from 'next-intl/server'
import { Configuration, Footer as FooterType } from '@/payload-types'

export async function Footer() {
  const footerData: FooterType = await getCachedGlobal('footer', 1)()
  const configuration: Configuration = await getCachedGlobal('configuration', 1)()
  const t = await getTranslations({ locale: 'de' })

  const logo = configuration?.logoSmallLight
  const logoSrc = logo && typeof logo !== 'number' && logo.url ? logo.url : undefined

  const privacyPolicyPage =
    configuration?.privacyPolicy && typeof configuration.privacyPolicy !== 'number'
      ? configuration.privacyPolicy
      : null

  const imprintPage =
    configuration?.imprint && typeof configuration.imprint !== 'number'
      ? configuration.imprint
      : null

  const socialLinks = [
    { platform: 'instagram', url: configuration?.instagram },
    { platform: 'facebook', url: configuration?.facebook },
    { platform: 'youtube', url: configuration?.youtube },
    { platform: 'linkedin', url: configuration?.linkedin },
    { platform: 'x', url: configuration?.x },
    { platform: 'pinterest', url: configuration?.pinterest },
    { platform: 'tiktok', url: configuration?.tiktok },
  ].filter(({ url }) => url != null && url !== undefined)

  return (
    <FooterComponent
      footerNav={footerData?.footerNav || []}
      logoSrc={logoSrc}
      socialLinks={socialLinks}
      company={configuration?.company}
      copyright={t('copyright')}
      privacyPolicyPage={privacyPolicyPage}
      imprintPage={imprintPage}
      privacyPolicyLabel={t('privacyPolicy')}
      imprintLabel={t('imprint')}
    />
  )
}
