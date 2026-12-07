import 'server-only'
import { createHash } from 'node:crypto'

// Vercel sets these and overwrites any value the client sends
const IP_HEADERS = ['x-vercel-forwarded-for', 'x-real-ip', 'x-forwarded-for']

// Local requests have no proxy header: they share one visitor
export const UNKNOWN_VISITOR = 'unknown'

export const readClientIp = (headers: Headers): string => {
  for (const name of IP_HEADERS) {
    const first = headers.get(name)?.split(',')[0]?.trim()
    if (first) return first
  }
  return UNKNOWN_VISITOR
}

// The raw IP is never stored or logged; only this hash is a key
export const hashVisitor = (ip: string): string =>
  createHash('sha256').update(`ai-chat-portfolio:${ip}`).digest('hex')

export const getVisitorId = (headers: Headers): string =>
  hashVisitor(readClientIp(headers))
