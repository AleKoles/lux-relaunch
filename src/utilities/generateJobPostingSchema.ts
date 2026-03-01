import { getServerSideURL } from './getURL'

function extractTextFromLexical(node: any, html = false): string {
  if (!node || typeof node !== 'object') return ''

  if (node.text) {
    return html ? escapeHtml(node.text) : node.text
  }

  if (Array.isArray(node.children)) {
    return node.children
      .map((child: any) => {
        if (child.text) {
          return html ? escapeHtml(child.text) : child.text
        }

        if (html) {
          if (child.type === 'paragraph') {
            return `<p>${extractTextFromLexical(child, html)}</p>`
          }
          if (child.type === 'heading') {
            const tag = `h${child.tag || '2'}`
            return `<${tag}>${extractTextFromLexical(child, html)}</${tag}>`
          }
          if (child.type === 'list') {
            const tag = child.listType === 'number' ? 'ol' : 'ul'
            return `<${tag}>${extractTextFromLexical(child, html)}</${tag}>`
          }
          if (child.type === 'listitem') {
            return `<li>${extractTextFromLexical(child, html)}</li>`
          }
          if (child.type === 'link') {
            const url = child.fields?.url || child.fields?.doc?.slug || '#'
            return `<a href="${url}">${extractTextFromLexical(child, html)}</a>`
          }
        }

        return extractTextFromLexical(child, html)
      })
      .join(html ? '' : ' ')
  }

  return ''
}

function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  }
  return text.replace(/[&<>"']/g, (m) => map[m])
}

function formatDate(date: string | Date | null | undefined): string {
  if (!date) return ''
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toISOString().split('T')[0]
}

function getValidThroughDate(datePosted: string | Date | null | undefined): string {
  if (!datePosted) {
    const nextYear = new Date()
    nextYear.setFullYear(nextYear.getFullYear() + 1)
    return formatDate(nextYear)
  }

  const posted = typeof datePosted === 'string' ? new Date(datePosted) : datePosted
  const validThrough = new Date(posted)
  validThrough.setFullYear(validThrough.getFullYear() + 1)
  return formatDate(validThrough)
}

export function generateJobPostingSchema(
  job: any | null,
  configuration: any | null,
): object | null {
  if (!job) return null

  const siteUrl = getServerSideURL()
  const siteName =
    (configuration?.company && typeof configuration.company === 'string'
      ? configuration.company
      : process.env.SITE_NAME) || 'Company'

  const logoUrl =
    configuration?.logoSmallLight &&
    typeof configuration.logoSmallLight === 'object' &&
    configuration.logoSmallLight.url
      ? siteUrl + configuration.logoSmallLight.url
      : undefined

  const description = job.joblistText
    ? extractTextFromLexical(
        typeof job.joblistText === 'object' && 'root' in job.joblistText
          ? job.joblistText.root
          : job.joblistText,
        true,
      )
    : ''

  const datePosted = formatDate(job.publishedAt)
  const validThrough = getValidThroughDate(job.publishedAt)

  const schema: any = {
    '@context': 'https://schema.org/',
    '@type': 'JobPosting',
    title: job.title || '',
    description: description ? `<p>${description}</p>` : '',
    identifier: {
      '@type': 'PropertyValue',
      name: siteName,
      value: job.id?.toString() || '',
    },
    datePosted,
    validThrough,
    applicantLocationRequirements: {
      '@type': 'Country',
      name: job.jobLocation?.country || 'Germany',
    },
  }

  if (job.jobLocationTypeTELECOMMUTE) {
    schema.jobLocationType = 'TELECOMMUTE'
  }

  if (job.jobLocation) {
    const address: any = {
      '@type': 'PostalAddress',
    }

    if (job.jobLocation.street) address.streetAddress = job.jobLocation.street
    if (job.jobLocation.houseNumber) {
      address.streetAddress = `${address.streetAddress || ''} ${job.jobLocation.houseNumber}`.trim()
    }
    if (job.jobLocation.zipcode) address.postalCode = job.jobLocation.zipcode
    if (job.jobLocation.city) address.addressLocality = job.jobLocation.city
    if (job.jobLocation.country) address.addressCountry = job.jobLocation.country

    schema.jobLocation = {
      '@type': 'Place',
      address,
    }
  }

  if (Array.isArray(job.jobEmploymentType) && job.jobEmploymentType.length > 0) {
    schema.employmentType = job.jobEmploymentType
  }

  schema.hiringOrganization = {
    '@type': 'Organization',
    name: siteName,
    sameAs: siteUrl,
  }

  if (logoUrl) {
    schema.hiringOrganization.logo = logoUrl
  }

  if (job.jobSalary || job.jobSalaryMax) {
    const minValue = job.jobSalary || job.jobSalaryMax || 30000
    const maxValue = job.jobSalaryMax || job.jobSalary || 30000

    schema.baseSalary = {
      '@type': 'MonetaryAmount',
      currency: 'EUR',
      minValue,
      maxValue,
    }

    if (job.jobSalaryQuantitativeValue) {
      schema.baseSalary.value = {
        '@type': 'QuantitativeValue',
        unitText: job.jobSalaryQuantitativeValue,
      }
    }
  }

  return schema
}
