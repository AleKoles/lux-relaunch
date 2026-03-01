import type { Metadata } from 'next'
import { GeistMono } from 'geist/font/mono'
import { GeistSans } from 'geist/font/sans'
import React from 'react'
import { Providers } from '../../providers/index.js'
import { mergeOpenGraph } from '../../utilities/mergeOpenGraph.js'
import { getServerSideURL } from '../../utilities/getURL.js'
import { getCachedGlobal } from '../../utilities/getGlobals.js'

import './globals.css'

function cn(...classes: (string | undefined)[]) {
  return classes.filter(Boolean).join(' ')
}

type Args = {
  children: React.ReactNode
}

export default async function RootLayout({ children }: Args) {
  const configuration = (await getCachedGlobal('configuration', 1)()) as any
  const favicon = configuration?.favicon
  const faviconUrl = favicon && typeof favicon !== 'number' && favicon.url ? favicon.url : ''

  return (
    <html
      className={cn(GeistSans.variable, GeistMono.variable)}
      lang="en"
      suppressHydrationWarning
    >
      <head>
        <link href={faviconUrl || '/favicon.ico'} rel="icon" sizes="32x32" />
        <link href={faviconUrl || '/favicon.svg'} rel="icon" type="image/svg+xml" />
      </head>
      <body>
        <Providers>
          {children}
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
