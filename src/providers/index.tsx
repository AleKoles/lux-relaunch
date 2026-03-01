import React from 'react'
import { HeaderThemeProvider } from './HeaderTheme/index'
import { ThemeProvider } from './Theme/index'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages } from 'next-intl/server'
import { Toaster } from 'sonner'
import { CookieConsentProvider } from '@luxmedien/ui/cookie-consent'
import { cookieConfig } from '../config/cookie.config'

type ProvidersProps = {
  children: React.ReactNode
}

export const Providers: React.FC<ProvidersProps> = async ({ children }) => {
  const messages = await getMessages()
  return (
    <ThemeProvider>
      <HeaderThemeProvider>
        <NextIntlClientProvider messages={messages}>
          <CookieConsentProvider cookieConfig={cookieConfig}>
            {children}
            <Toaster />
          </CookieConsentProvider>
        </NextIntlClientProvider>
      </HeaderThemeProvider>
    </ThemeProvider>
  )
}
