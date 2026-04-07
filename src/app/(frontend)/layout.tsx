import type { Metadata } from 'next'
import { GeistMono } from 'geist/font/mono'
import { GeistSans } from 'geist/font/sans'
import React from 'react'
import { Providers } from '../../providers/index'
import { mergeOpenGraph } from '../../utilities/mergeOpenGraph'
import { getServerSideURL } from '../../utilities/getURL'
import { getCachedGlobal } from '../../utilities/getGlobals'
import { getTranslations } from 'next-intl/server'
import { Header } from '../../components/Header/index'
import { Footer } from '../../components/Footer/index'
import { TrackingManager } from '@luxmedien/ui/tracking-manager'
import type { TrackingConfig } from '@luxmedien/ui/tracking-manager'
import { TransitionProvider } from '@luxmedien/ui/page-transition'
import { CookieSettingsButton } from '@luxmedien/ui/cookie-consent'

import './globals.css'
import { Configuration } from '@/payload-types'

function cn(...classes: (string | undefined)[]) {
  return classes.filter(Boolean).join(' ')
}

type Args = {
  children: React.ReactNode
}

export default async function RootLayout({ children }: Args) {
  const configuration: Configuration = await getCachedGlobal('configuration', 1)()
  const t = await getTranslations()
  const favicon = configuration?.favicon
  const faviconUrl = favicon && typeof favicon !== 'number' && favicon.url ? favicon.url : ''

  const trackingConfig: TrackingConfig = {
    googleAnalyticsID:
      typeof configuration?.googleAnalyticsId === 'string' ? configuration.googleAnalyticsId : '',
    googleAdsID:
      typeof configuration?.googleAdsId === 'string' ? configuration.googleAdsId : undefined,
    callConversionID:
      typeof configuration?.conversionId === 'string' ? configuration.conversionId : undefined,
    phone: typeof configuration?.phone === 'string' ? configuration.phone : undefined,
    sstUri:
      typeof configuration?.sstUrl === 'string' && configuration.sstUrl.trim() !== ''
        ? configuration.sstUrl
        : undefined,
    metaPixelID:
      typeof configuration?.metaPixelID === 'string' && configuration.metaPixelID.trim() !== ''
        ? configuration.metaPixelID.trim()
        : undefined,
  }

  return (
    <html className={cn(GeistSans.variable, GeistMono.variable)} lang="en" suppressHydrationWarning>
      <head>
        <link href={faviconUrl || '/favicon.ico'} rel="icon" sizes="32x32" />
        <link href={faviconUrl || '/favicon.svg'} rel="icon" type="image/svg+xml" />
        {trackingConfig.googleAnalyticsID && (
          <script
            dangerouslySetInnerHTML={{
              __html: `
window.dataLayer = window.dataLayer || [];
window.gtag = window.gtag || function(){window.dataLayer.push(arguments);};
(function(){
  var c = null;
  try {
    var parts = document.cookie.split('; ');
    for (var i = 0; i < parts.length; i++) {
      if (parts[i].indexOf('cookie_consent=') === 0) {
        c = JSON.parse(decodeURIComponent(parts[i].slice(15)));
        break;
      }
    }
  } catch(e) {}
  gtag('consent', 'default', {
    analytics_storage: c && c['google-analytics'] ? 'granted' : 'denied',
    ad_storage: c && c['google-ads'] ? 'granted' : 'denied',
    ad_personalization: c && c['google-ads'] ? 'granted' : 'denied',
    ad_user_data: c && c['google-analytics'] ? 'granted' : 'denied',
    wait_for_update: c ? 0 : 2000
  });
})();
              `,
            }}
          />
        )}
      </head>
      <body>
        <Providers>
          <TransitionProvider>
            <Header />
            {children}
            <Footer />
            <CookieSettingsButton label={t('cookie.settings.title')} />
          </TransitionProvider>
          {(trackingConfig.googleAnalyticsID || trackingConfig.metaPixelID) && (
            <TrackingManager config={trackingConfig} />
          )}
        </Providers>
      </body>
    </html>
  )
}

export const metadata: Metadata = {
  metadataBase: new URL(getServerSideURL()),
  openGraph: mergeOpenGraph(),
  twitter: {
    card: 'summary_large_image',
  },
}
