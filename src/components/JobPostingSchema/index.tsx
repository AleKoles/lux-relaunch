import type { JobSchemaData, ConfigurationSchemaData } from '@/utilities/generateJobPostingSchema'
import { generateJobPostingSchema } from '@/utilities/generateJobPostingSchema'

type Props = {
  job: JobSchemaData | null
  configuration: ConfigurationSchemaData | null
}

export function JobPostingSchema({ job, configuration }: Props) {
  const schema = generateJobPostingSchema(job, configuration)

  if (!schema) return null

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema, null, 0) }}
    />
  )
}
