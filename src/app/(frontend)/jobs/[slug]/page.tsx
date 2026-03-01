import type { Metadata } from 'next'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { draftMode } from 'next/headers'
import React, { cache } from 'react'
import { MapPin, Clock } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import type { Form as FormType } from '@payloadcms/plugin-form-builder/types'

import { generateMeta } from '../../../../utilities/generateMeta'
import { getCachedGlobal } from '../../../../utilities/getGlobals'
import PageClient from './page.client'
import { PayloadRedirects } from '../../../../components/PayloadRedirects/index'
import { LivePreviewListener } from '../../../../components/LivePreviewListener/index'
import { JobPostingSchema } from '../../../../components/JobPostingSchema/index'
import { RenderHero } from '@luxmedien/ui/heroes'
import RichText from '@luxmedien/ui/rich-text'
import { Media } from '@luxmedien/ui/media'
import { FormBlock } from '@luxmedien/ui/blocks'
import { GoogleMap } from '@luxmedien/ui/blocks'

export async function generateStaticParams() {
  const payload = await getPayload({ config: configPromise })
  const jobs = await payload.find({
    collection: 'jobs',
    draft: false,
    limit: 1000,
    overrideAccess: false,
    pagination: false,
    select: { slug: true },
  })
  return jobs.docs.map(({ slug }) => ({ slug }))
}

type Args = {
  params: Promise<{ slug?: string }>
}

export default async function JobPage({ params: paramsPromise }: Args) {
  const { isEnabled: draft } = await draftMode()
  const { slug = '' } = await paramsPromise
  const url = '/jobs/' + slug
  const job = await queryJobBySlug({ slug })

  if (!job) return <PayloadRedirects url={url} />

  const t = await getTranslations({ locale: 'de', namespace: 'jobs' })
  const configuration = (await getCachedGlobal('configuration', 1)()) as any

  let privacyPolicyUrl = ''
  if (configuration?.privacyPolicy && typeof configuration.privacyPolicy === 'object') {
    privacyPolicyUrl = `/${(configuration.privacyPolicy as any).slug}`
  }

  const recaptchaSiteKey =
    typeof configuration?.googleRecaptchaSiteKey === 'string'
      ? configuration.googleRecaptchaSiteKey
      : undefined

  const {
    hero,
    title,
    jobImage,
    joblistText,
    jobLocation,
    jobLocationTypeTELECOMMUTE,
    jobEmploymentType,
    jobTasks,
    jobRequirements,
    jobOffers,
    showMap,
    form,
    enableIntro,
  } = job as any

  const hasHeroTitle = hero && hero.type !== 'none' && hero.title
  const hasHeroDescription = hero && hero.type !== 'none' && hero.description
  const shouldShowTitle = !hasHeroTitle
  const shouldShowDescription = !hasHeroDescription

  const employmentTypeLabels: Record<string, string> = {
    FULL_TIME: t('employmentTypes.FULL_TIME'),
    PART_TIME: t('employmentTypes.PART_TIME'),
    CONTRACTOR: t('employmentTypes.CONTRACTOR'),
    TEMPORARY: t('employmentTypes.TEMPORARY'),
    INTERN: t('employmentTypes.INTERN'),
    VOLUNTEER: t('employmentTypes.VOLUNTEER'),
  }

  const employmentTypeText = jobEmploymentType
    ? Array.isArray(jobEmploymentType)
      ? jobEmploymentType.map((type: string) => employmentTypeLabels[type] || type).join(', ')
      : employmentTypeLabels[jobEmploymentType] || jobEmploymentType
    : ''

  const locationText = jobLocation?.city || configuration?.city || ''

  const googleMapsApiKey = process.env.GOOGLE_MAPS_API_KEY || ''

  return (
    <>
      <JobPostingSchema job={job} configuration={configuration} />
      <main>
        <PageClient />

        <PayloadRedirects disableNotFound url={url} />

        {draft && <LivePreviewListener />}

        {hero && <RenderHero {...hero} />}

        <div className="container max-w-7xl mx-auto px-4 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
            <div className="lg:col-span-2 prose-xs md:prose-md lg:prose-lg shadow-md rounded-lg p-4 lg:p-6">
              {shouldShowTitle && <h1 className="mb-6 mt-8">{title}</h1>}

              <div className="flex flex-wrap items-center gap-3 mb-6 not-prose">
                {employmentTypeText && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span>{employmentTypeText}</span>
                  </div>
                )}
                {locationText && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    <span>{locationText}</span>
                  </div>
                )}
              </div>

              {shouldShowDescription && joblistText && (
                <div className="mb-8">
                  <RichText data={joblistText} enableGutter={false} />
                </div>
              )}

              {jobImage && typeof jobImage === 'object' && (
                <div className="mb-8 max-w-2xl not-prose">
                  <Media resource={jobImage as any} />
                </div>
              )}

              {jobLocation && jobLocationTypeTELECOMMUTE && (
                <div className="mb-8 not-prose">
                  <p className="mb-2 text-sm text-muted-foreground">{t('remoteWorkAvailable')}</p>
                </div>
              )}

              {jobTasks && (
                <div className="mb-8">
                  <h2 className="text-xl md:text-2xl font-semibold mb-4">{t('tasksTitle')}</h2>
                  <RichText className="richtext-checklist" data={jobTasks} enableGutter={false} />
                </div>
              )}

              {jobRequirements && (
                <div className="mb-8">
                  <h2 className="text-xl md:text-2xl font-semibold mb-4">
                    {t('requirementsTitle')}
                  </h2>
                  <RichText
                    className="richtext-checklist"
                    data={jobRequirements}
                    enableGutter={false}
                  />
                </div>
              )}

              {jobOffers && (
                <div className="mb-8">
                  <h2 className="text-xl md:text-2xl font-semibold mb-4">{t('offersTitle')}</h2>
                  <RichText className="richtext-checklist" data={jobOffers} enableGutter={false} />
                </div>
              )}
            </div>

            <div className="lg:col-span-1">
              {form && typeof form === 'object' && (
                <div className="sticky top-40 p-4 lg:p-6 shadow-md rounded-lg">
                  <h2 className="text-xl md:text-2xl font-semibold mb-2">{t('applyNow')}</h2>
                  <p className="text-sm text-muted-foreground mb-6 not-prose">
                    {t('applySubtitle')}
                  </p>
                  <FormBlock
                    form={form as unknown as FormType}
                    enableIntro={enableIntro ?? false}
                    recaptchaSiteKey={recaptchaSiteKey}
                    privacyPolicyUrl={privacyPolicyUrl}
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {showMap && jobLocation?.latitude && jobLocation?.longitude && (
          <GoogleMap
            location={jobLocation}
            apiKey={googleMapsApiKey}
            blockType="googleMap"
          />
        )}
      </main>
    </>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { slug = '' } = await paramsPromise
  const job = await queryJobBySlug({ slug })
  return generateMeta({ doc: job })
}

const queryJobBySlug = cache(async ({ slug }: { slug: string }) => {
  const { isEnabled: draft } = await draftMode()
  const payload = await getPayload({ config: configPromise })
  const result = await payload.find({
    collection: 'jobs',
    draft,
    limit: 1,
    overrideAccess: draft,
    pagination: false,
    depth: 1,
    where: { slug: { equals: slug } },
  })
  return result.docs?.[0] || null
})
