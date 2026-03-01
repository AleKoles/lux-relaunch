import React from 'react'
import { HeaderThemeProvider } from './HeaderTheme/index.js'
import { ThemeProvider } from './Theme/index.js'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages } from 'next-intl/server'
import { Toaster } from 'sonner'
import { CookieConsentProvider } from '@luxmedien/ui/cookie-consent'

type ProvidersProps = {
  children: React.ReactNode
}

export const Providers: React.FC<ProvidersProps> = async ({ children }) => {
  const messages = await getMessages()
  return (
    <ThemeProvider>
      <HeaderThemeProvider>
        <NextIntlClientProvider messages={messages}>
          <CookieConsentProvider>
            {children}
            <Toaster />
          </CookieConsentProvider>
        </NextIntlClientProvider>
      </HeaderThemeProvider>
    </ThemeProvider>
  )
}
