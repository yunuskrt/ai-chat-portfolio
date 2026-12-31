import 'server-only'
import { randomUUID } from 'node:crypto'
import { getDeployment, readAlertDsn } from '@/lib/agent/env'
import type { LimitScope } from '@/lib/agent/limits'
import type { Outcome, OutcomeRecord } from '@/lib/agent/outcome'

export const ALERT_INTERVAL_MS = 600_000
export const ALERT_TIMEOUT_MS = 2000

const CLIENT = { name: 'ai-chat-portfolio', version: '1.0.0' }

// Only fixed texts and codes: never a visitor's text, IP, key or address
export type Alert = {
  title: string
  reason: string
  tags: Record<string, string>
}

const TITLES: Partial<Record<Outcome, string>> = {
  failed: 'Live chat failed',
  late: 'Live chat too slow',
  limited: 'Live chat paused',
}

// A visitor over their own quota is normal; every other refusal is not
const VISITOR_SCOPES: readonly string[] = [
  'minute',
  'day',
] satisfies LimitScope[]

// null when the outcome needs no attention
export const outcomeAlert = ({
  outcome,
  reason,
  locale,
}: Pick<OutcomeRecord, 'outcome' | 'reason' | 'locale'>): Alert | null => {
  const title = TITLES[outcome]
  if (!title || !reason) return null
  if (outcome === 'limited' && VISITOR_SCOPES.includes(reason)) return null
  return { title, reason, tags: { outcome, locale } }
}

export type AlertTarget = { url: string; publicKey: string }

export const parseDsn = (dsn: string): AlertTarget | null => {
  const { host, pathname, username } = new URL(dsn)
  const projectId = pathname.slice(1)
  if (!username || !/^\d+$/.test(projectId)) return null
  return {
    url: `https://${host}/api/${projectId}/envelope/`,
    publicKey: username,
  }
}

// Sentry's envelope: a header line, an item header and the event
export const buildEnvelope = (
  { title, reason, tags }: Alert,
  environment: string,
  date: Date,
): string => {
  const eventId = randomUUID().replaceAll('-', '')
  const event = {
    event_id: eventId,
    timestamp: date.getTime() / 1000,
    platform: 'node',
    level: 'error',
    environment,
    message: `${title}: ${reason}`,
    fingerprint: [title, reason],
    tags,
    sdk: { ...CLIENT, settings: { infer_ip: 'never' } },
  }
  const header = { event_id: eventId, sent_at: date.toISOString() }
  return [header, { type: 'event' }, event]
    .map((line) => `${JSON.stringify(line)}\n`)
    .join('')
}

const lastSent = new Map<string, number>()

const isDue = (key: string, now: number): boolean => {
  const last = lastSent.get(key)
  if (last !== undefined && now - last < ALERT_INTERVAL_MS) return false
  lastSent.set(key, now)
  return true
}

// Never throws: a lost alert must not touch the visitor's answer
export const sendAlert = async (alert: Alert): Promise<void> => {
  try {
    const dsn = readAlertDsn()
    const target = dsn && parseDsn(dsn)
    if (!target) return
    const date = new Date()
    if (!isDue(`${alert.title}|${alert.reason}`, date.getTime())) return
    const client = `${CLIENT.name}/${CLIENT.version}`
    await fetch(target.url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-sentry-envelope',
        'X-Sentry-Auth': `Sentry sentry_version=7, sentry_client=${client}, sentry_key=${target.publicKey}`,
      },
      body: buildEnvelope(alert, getDeployment(), date),
      signal: AbortSignal.timeout(ALERT_TIMEOUT_MS),
    })
  } catch {
    // The outcome is already in the server log
  }
}
