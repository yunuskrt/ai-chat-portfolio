import type { Instrumentation } from 'next'

export const onRequestError: Instrumentation.onRequestError = async (
  error,
  _request,
  { routePath, routeType },
) => {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return
  const { sendAlert } = await import('@/lib/agent/alerts')
  const name = error instanceof Error ? error.name : 'unknown error'
  const digest =
    typeof error === 'object' && error !== null && 'digest' in error
      ? String(error.digest)
      : 'none'
  await sendAlert({
    title: 'Server error',
    reason: `${name} in ${routePath}`,
    tags: { routeType, digest },
  })
}
