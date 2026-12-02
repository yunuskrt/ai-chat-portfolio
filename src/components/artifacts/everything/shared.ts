export const EVERYTHING_GROUPS = [
  'summary',
  'skills',
  'projects',
  'experience',
  'credentials',
  'contact',
] as const

export type EverythingGroup = (typeof EVERYTHING_GROUPS)[number]
