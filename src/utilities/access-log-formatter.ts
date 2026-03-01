type AccessLogData = {
  ip: string
  timestamp: Date
  method: string
  path: string
  httpVersion: string
  statusCode: number
  responseSize: number
  referer: string
  userAgent: string
  siteId?: string
}

export function formatApacheCombinedLog(data: AccessLogData): string {
  const { ip, timestamp, method, path, httpVersion, statusCode, responseSize, referer, userAgent, siteId } = data

  const apacheTimestamp = formatApacheTimestamp(timestamp)
  const ipField = ip || '-'
  const sizeField = responseSize > 0 ? responseSize.toString() : '-'
  const refererField = referer || '-'
  const userAgentField = userAgent || '-'
  const requestLine = `"${method} ${path} ${httpVersion}"`

  const logLine = `${ipField} - - [${apacheTimestamp}] ${requestLine} ${statusCode} ${sizeField} "${refererField}" "${userAgentField}"`

  if (siteId) {
    return `[${siteId}] ${logLine}`
  }

  return logLine
}

function formatApacheTimestamp(date: Date): string {
  const day = String(date.getUTCDate()).padStart(2, '0')
  const month = getApacheMonth(date.getUTCMonth())
  const year = date.getUTCFullYear()
  const hours = String(date.getUTCHours()).padStart(2, '0')
  const minutes = String(date.getUTCMinutes()).padStart(2, '0')
  const seconds = String(date.getUTCSeconds()).padStart(2, '0')
  const timezone = getApacheTimezone(date)
  return `${day}/${month}/${year}:${hours}:${minutes}:${seconds} ${timezone}`
}

function getApacheMonth(monthIndex: number): string {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  return months[monthIndex]!
}

function getApacheTimezone(date: Date): string {
  const offset = -date.getTimezoneOffset()
  const sign = offset >= 0 ? '+' : '-'
  const hours = String(Math.floor(Math.abs(offset) / 60)).padStart(2, '0')
  const minutes = String(Math.abs(offset) % 60).padStart(2, '0')
  return `${sign}${hours}${minutes}`
}

export function extractClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) {
    const ips = forwarded.split(',').map((ip) => ip.trim())
    return ips[0] || '-'
  }
  const realIp = request.headers.get('x-real-ip')
  if (realIp) return realIp
  return '-'
}

export function getResponseSize(response: Response): number {
  const contentLength = response.headers.get('content-length')
  if (contentLength) {
    const size = parseInt(contentLength, 10)
    return isNaN(size) ? 0 : size
  }
  return 0
}
