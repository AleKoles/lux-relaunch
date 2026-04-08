import React from 'react'
import { HeaderThemeProvider } from './HeaderTheme/index'
import { ThemeProvider } from './Theme/index'
import { NextIntlClientProvider } from 'next-intl'
import { getLocale, getMessages } from 'next-intl/server'
import { Toaster } from 'sonner'
import { CookieConsentWrapper } from './CookieConsentWrapper'

type ProvidersProps = {
  children: React.ReactNode
}

export const Providers: React.FC<ProvidersProps> = async ({ children }) => {
  const [messages, locale] = await Promise.all([getMessages(), getLocale()])
  return (
    <ThemeProvider>
      <HeaderThemeProvider>
        <NextIntlClientProvider messages={messages}>
          <CookieConsentWrapper locale={locale}>
            {children}
            <Toaster />
          </CookieConsentWrapper>
        </NextIntlClientProvider>
      </HeaderThemeProvider>
    </ThemeProvider>
  )
}
