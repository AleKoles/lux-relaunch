import { NextRequest, NextResponse } from 'next/server'
import { withAccessLog } from '@/utilities/with-access-log'

const GEOCODE_STATUS_GUIDANCE: Record<string, string> = {
  REQUEST_DENIED:
    'API key invalid or restricted. Enable Geocoding API in Google Cloud Console, check key restrictions, and ensure billing is enabled.',
  OVER_QUERY_LIMIT: 'Geocoding quota exceeded. Check usage limits in Google Cloud Console.',
  ZERO_RESULTS: 'No results found for this address.',
  INVALID_REQUEST: 'Address format is invalid.',
}

function getGeocodeErrorMessage(data: { status?: string; error_message?: string }): string {
  const message =
    data.error_message ||
    GEOCODE_STATUS_GUIDANCE[data.status ?? ''] ||
    data.status ||
    'Geocoding failed'
  return message
}

async function geocodeHandler(request: NextRequest) {
  try {
    const { address } = await request.json()

    if (!address) {
      return NextResponse.json({ error: 'Missing address' }, { status: 400 })
    }

    const apiKey = process.env.GOOGLE_GEOCODING_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: 'Server misconfigured' }, { status: 500 })
    }

    const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
      address,
    )}&key=${encodeURIComponent(apiKey)}`

    const googleRes = await fetch(url)
    const data = await googleRes.json()

    if (data.status !== 'OK' || !data.results || !data.results.length) {
      const errorMessage = getGeocodeErrorMessage(data)
      return NextResponse.json({ error: errorMessage }, { status: 400 })
    }

    const result = data.results[0]
    const { lat, lng } = result.geometry.location

    return NextResponse.json({
      latitude: lat,
      longitude: lng,
    })
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error)
    const stack = error instanceof Error ? error.stack : undefined
    const timestamp = new Date().toISOString()

    process.stderr.write(`[ERROR] ${timestamp} Geocoding error: ${errorMsg}\n`)
    if (stack) {
      process.stderr.write(`[ERROR] ${timestamp} Stack: ${stack}\n`)
    }

    return NextResponse.json({ error: 'Geocoding failed' }, { status: 500 })
  }
}

export const POST = withAccessLog(geocodeHandler)
