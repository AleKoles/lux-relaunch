import { getRequestConfig } from 'next-intl/server'
import { routing } from './routing'
import { defaultTranslations, type SupportedLocale } from '@luxmedien/ui/i18n'

import en from './messages/en.json'

type Messages = typeof en

declare global {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface IntlMessages extends Messages {}
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Recursively merge two objects. Values from `override` take precedence. */
function deepMerge(
  base: Record<string, unknown>,
  override: Record<string, unknown>,
): Record<string, unknown> {
  const result: Record<string, unknown> = { ...base }
  for (const key of Object.keys(override)) {
    if (isRecord(result[key]) && isRecord(override[key])) {
      result[key] = deepMerge(
        result[key] as Record<string, unknown>,
        override[key] as Record<string, unknown>,
      )
    } else {
      result[key] = override[key]
    }
  }
  return result
}

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale

  if (!locale || !routing.locales.includes(locale)) {
    locale = routing.defaultLocale
  }

  const appMessages = (await import(`./messages/${locale}.json`)).default
  const uiDefaults = defaultTranslations[locale as SupportedLocale] ?? defaultTranslations.en

  return {
    locale,
    messages: deepMerge(uiDefaults as Record<string, unknown>, appMessages),
  }
})
