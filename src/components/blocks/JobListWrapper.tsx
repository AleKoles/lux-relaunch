import React from 'react'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { getTranslations } from 'next-intl/server'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { JobListBlock } from '@luxmedien/ui/blocks/job-list'
import type { Configuration } from '@/payload-types'

async function queryJobs() {
  const payload = await getPayload({ config: configPromise })
  const result = await payload.find({
    collection: 'jobs',
    draft: false,
    limit: 100,
    overrideAccess: false,
    depth: 1,
    where: {
      _status: { equals: 'published' },
    },
    sort: '-createdAt',
  })
  return result.docs || []
}

export default async function JobListWrapper(props: Record<string, unknown>) {
  const t = await getTranslations('jobs')
  const [jobs, configuration] = await Promise.all([
    queryJobs(),
    getCachedGlobal('configuration', 1)() as Promise<Configuration>,
  ])

  const employmentTypeLabels: Record<string, string> = {
    FULL_TIME: t('employmentTypes.FULL_TIME'),
    PART_TIME: t('employmentTypes.PART_TIME'),
    CONTRACTOR: t('employmentTypes.CONTRACTOR'),
    TEMPORARY: t('employmentTypes.TEMPORARY'),
    INTERN: t('employmentTypes.INTERN'),
    VOLUNTEER: t('employmentTypes.VOLUNTEER'),
  }

  return (
    <JobListBlock
      {...(props as any)}
      jobs={jobs as any}
      configuration={configuration}
      employmentTypeLabels={employmentTypeLabels}
      viewJobLabel={t('viewJob')}
    />
  )
}
