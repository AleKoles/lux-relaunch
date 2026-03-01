import { NextRequest, NextResponse } from 'next/server'
import {
  formatApacheCombinedLog,
  extractClientIp,
  getResponseSize,
} from './utilities/access-log-formatter.js'

const SITE_ID = process.env.SITE_ID

const shouldLogRequest = (pathname: string): boolean => {
  if (pathname.startsWith('/_next')) return false
  if (pathname.startsWith('/favicon.ico')) return false
  if (pathname.match(/\.(ico|png|jpg|jpeg|gif|svg|css|js|woff|woff2|ttf|eot|webp|avif)$/)) {
    return false
  }
  return true
}

export default async function middleware(request: NextRequest) {
  const startTime = Date.now()
  const response = NextResponse.next()

  const consent = request.cookies.get('cookie-consent')
  if (consent) {
    response.headers.set('x-cookie-consent', consent.value)
  }

  if (!shouldLogRequest(request.nextUrl.pathname)) {
    return response
  }

  if (process.env.NODE_ENV === 'development') {
    return response
  }

  const ip = extractClientIp(request)
  const method = request.method
  const path = request.nextUrl.pathname + request.nextUrl.search
  const referer = request.headers.get('referer') || '-'
  const userAgent = request.headers.get('user-agent') || '-'
  const httpVersion = 'HTTP/1.1'

  Promise.resolve().then(async () => {
    try {
      await new Promise((resolve) => setTimeout(resolve, 10))
      const statusCode = response.status || 200
      const responseSize = getResponseSize(response)
      const logLine = formatApacheCombinedLog({
        ip,
        timestamp: new Date(startTime),
        method,
        path,
        httpVersion,
        statusCode,
        responseSize,
        referer,
        userAgent,
        siteId: SITE_ID,
      })
      console.log(logLine)
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error)
      console.error(`[ERROR] ${new Date().toISOString()} Failed to log request: ${errorMsg}`)
    }
  })

  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:ico|png|jpg|jpeg|gif|svg|css|js|woff|woff2|ttf|eot|webp|avif)).*)',
  ],
}
