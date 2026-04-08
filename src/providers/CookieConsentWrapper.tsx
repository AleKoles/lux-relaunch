'use client'

import React from 'react'
import { useTranslations } from 'next-intl'
import {
  CookieConsentProvider,
  type CookieConsentProviderProps,
} from '@luxmedien/ui/cookie-consent'

type Props = Omit<CookieConsentProviderProps, 't'>

export const CookieConsentWrapper: React.FC<Props> = (props) => {
  const t = useTranslations('cookie')
  return <CookieConsentProvider {...props} t={t}>{props.children}</CookieConsentProvider>
}
