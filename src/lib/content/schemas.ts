import { z } from 'zod'

const text = z.string().trim().min(1)

export const localizedSchema = z.strictObject({ en: text, tr: text, fr: text })

const isoMonth = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, {
  error: 'Expected an ISO month (YYYY-MM)',
})

const slug = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, { error: 'Expected a kebab-case id' })

const externalUrl = z.httpUrl()

const publicPath = z
  .string()
  .regex(/^\/[^/\s]\S*$/, { error: 'Expected a path starting with /' })

const isOrdered = (range: { start: string; end: string | null }) =>
  range.end === null || range.end >= range.start

const ORDER_ERROR = { error: 'end is before start', path: ['end'] }

const uniqueBy =
  <T>(label: string, pick: (item: T) => string | number | undefined) =>
  (items: T[], ctx: z.RefinementCtx<T[]>) => {
    const seen = new Set<string | number>()
    items.forEach((item, index) => {
      const value = pick(item)
      if (value === undefined) return
      if (seen.has(value)) {
        ctx.addIssue({
          code: 'custom',
          message: `Duplicate ${label}: ${value}`,
          path: [index],
        })
      }
      seen.add(value)
    })
  }

const labelledLinkSchema = z.strictObject({
  label: localizedSchema,
  url: externalUrl,
})

const brandLinkSchema = z.strictObject({ label: text, url: externalUrl })

export const profileSchema = z.strictObject({
  name: text,
  fullName: text,
  headline: localizedSchema,
  role: localizedSchema,
  location: localizedSchema,
  pitch: localizedSchema,
  bio: localizedSchema,
  photo: publicPath,
  cv: z.strictObject({
    en: publicPath,
    tr: publicPath.optional(),
    fr: publicPath.optional(),
  }),
  spokenLanguages: z.array(
    z.strictObject({ name: localizedSchema, level: localizedSchema }),
  ),
  interests: z.array(localizedSchema),
})

export const skillGroupSchema = z.strictObject({
  area: localizedSchema,
  primary: z.boolean().optional(),
  items: z.array(text).min(1),
})

export const experienceSchema = z
  .strictObject({
    id: slug,
    company: text,
    url: externalUrl,
    role: localizedSchema,
    type: localizedSchema,
    start: isoMonth,
    end: isoMonth.nullable(),
    location: localizedSchema,
    summary: localizedSchema,
    highlights: z.array(localizedSchema),
    tags: z.array(text),
  })
  .refine(isOrdered, ORDER_ERROR)

export const projectSchema = z
  .strictObject({
    id: slug,
    category: localizedSchema,
    featured: z.boolean().optional(),
    ai: z.boolean().optional(),
    title: text,
    start: isoMonth,
    end: isoMonth.nullable(),
    summary: localizedSchema,
    overview: localizedSchema.optional(),
    caseStudy: z
      .strictObject({
        problem: localizedSchema,
        approach: localizedSchema,
        result: localizedSchema,
      })
      .optional(),
    stack: z.array(text),
    links: z.array(labelledLinkSchema),
  })
  .refine(isOrdered, ORDER_ERROR)

export const educationSchema = z
  .strictObject({
    school: localizedSchema,
    degree: localizedSchema,
    location: localizedSchema,
    start: isoMonth,
    end: isoMonth,
    url: externalUrl,
  })
  .refine(isOrdered, ORDER_ERROR)

const credentialFile = (extension: string) =>
  publicPath.regex(new RegExp(`^/credentials/[^/]+\\.${extension}$`), {
    error: `Expected /credentials/<file>.${extension}`,
  })

// Official names stay as issued; only the purpose is translated
export const certificateSchema = z.strictObject({
  id: slug,
  name: text,
  issuer: text,
  date: isoMonth,
  purpose: localizedSchema,
  skills: z.array(text).min(1),
  image: credentialFile('webp'),
  pdf: credentialFile('pdf').optional(),
  verifyUrl: externalUrl.optional(),
})

export const badgeSchema = certificateSchema.extend({
  level: text.optional(),
})

// Section anchors of the Credentials artifact, so no item id can take one
const CREDENTIAL_SECTIONS = [
  'certificates',
  'badges',
  'education',
  'languages',
] as const

const checkCredentialIds = (
  {
    certificates,
    badges,
  }: { certificates: { id: string }[]; badges: { id: string }[] },
  ctx: z.RefinementCtx,
) => {
  const seen = new Set<string>()
  const lists = { certificates, badges }
  Object.entries(lists).forEach(([list, items]) =>
    items.forEach(({ id }, index) => {
      const isSection = CREDENTIAL_SECTIONS.some((section) => section === id)
      if (isSection || seen.has(id)) {
        ctx.addIssue({
          code: 'custom',
          message: isSection
            ? `Credential id is a section anchor: ${id}`
            : `Duplicate credential id: ${id}`,
          path: [list, index, 'id'],
        })
      }
      seen.add(id)
    }),
  )
}

export const contactSchema = z.strictObject({
  email: z.email(),
  phone: text.optional(),
  location: localizedSchema,
  links: z.array(brandLinkSchema),
})

export const portfolioSchema = z
  .strictObject({
    profile: profileSchema,
    skills: z
      .array(skillGroupSchema)
      .min(1)
      .refine((groups) => groups.filter((group) => group.primary).length <= 1, {
        error: 'At most one skill group can be primary',
      }),
    experience: z
      .array(experienceSchema)
      .min(1)
      .superRefine(uniqueBy('experience id', (role) => role.id)),
    projects: z
      .array(projectSchema)
      .min(1)
      .superRefine(uniqueBy('project id', (project) => project.id)),
    education: z.array(educationSchema).min(1),
    certificates: z.array(certificateSchema),
    badges: z.array(badgeSchema),
    contact: contactSchema,
  })
  .superRefine(checkCredentialIds)

export const ARTIFACT_IDS = [
  'summary',
  'projects',
  'experience',
  'credentials',
  'contact',
  'everything',
] as const

export const artifactIdSchema = z.enum(ARTIFACT_IDS)

const keywordList = z.array(text).min(1)

// Each is true when the content has at least one matching entry
export const CONTENT_CONDITIONS = [
  'ai-projects',
  'certificates',
  'badges',
] as const

export const contentConditionSchema = z.enum(CONTENT_CONDITIONS)

export const KEYWORD_SOURCES = ['companies'] as const

const anchorCitationSchema = z.strictObject({
  artifact: artifactIdSchema,
  anchor: slug,
})

// A derived citation is picked from the content when the chat resolves
const derivedCitationSchema = z.union([
  z.strictObject({
    artifact: z.literal('projects'),
    derive: z.enum(['featured', 'ai']),
  }),
  z.strictObject({
    artifact: z.literal('experience'),
    derive: z.literal('latest-role'),
  }),
])

const citationListSchema = z.array(
  z.union([anchorCitationSchema, derivedCitationSchema]),
)

const stepsSchema = z.array(z.strictObject({ tool: text, arg: text })).min(1)

const slashSchema = z
  .string()
  .regex(/^\/[a-z]+$/, { error: 'Expected a slash command like /name' })

const variantSchema = z.strictObject({
  when: contentConditionSchema,
  chipLabel: localizedSchema.optional(),
  slash: slashSchema.optional(),
  steps: stepsSchema.optional(),
  reply: localizedSchema.optional(),
  citations: citationListSchema.optional(),
})

export const MAX_FOLLOW_UPS = 3

const followUpSchema = z.strictObject({
  intent: slug,
  question: localizedSchema,
})

type FollowUpOwner = { id: string; followUps?: { intent: string }[] }

const followUpProblem = (
  owner: string,
  target: string,
  ids: Set<string>,
  seen: Set<string>,
): string | null => {
  if (!ids.has(target)) return `asks the unknown intent "${target}"`
  if (target === owner) return 'asks its own intent'
  if (seen.has(target)) return `asks "${target}" twice`
  return null
}

const checkFollowUps = <T extends FollowUpOwner>(
  intents: T[],
  ctx: z.RefinementCtx<T[]>,
) => {
  const ids = new Set(intents.map(({ id }) => id))
  intents.forEach(({ id, followUps = [] }, index) => {
    const seen = new Set<string>()
    followUps.forEach(({ intent }, position) => {
      const problem = followUpProblem(id, intent, ids, seen)
      seen.add(intent)
      if (!problem) return
      ctx.addIssue({
        code: 'custom',
        message: `${id}: a follow-up ${problem}`,
        path: [index, 'followUps', position, 'intent'],
      })
    })
  })
}

export const intentSchema = z
  .strictObject({
    id: slug,
    artifact: artifactIdSchema,
    chipLabel: localizedSchema.optional(),
    chipOrder: z.int().min(0).optional(),
    slash: slashSchema.optional(),
    keywords: z.strictObject({
      en: keywordList,
      tr: keywordList,
      fr: keywordList,
    }),
    keywordsFrom: z.enum(KEYWORD_SOURCES).optional(),
    steps: stepsSchema,
    reply: localizedSchema,
    citations: citationListSchema,
    followUps: z.array(followUpSchema).max(MAX_FOLLOW_UPS).optional(),
    when: contentConditionSchema.optional(),
    variants: z.array(variantSchema).optional(),
  })
  .refine(
    (intent) =>
      intent.chipOrder === undefined || intent.chipLabel !== undefined,
    { error: 'chipOrder needs a chipLabel', path: ['chipOrder'] },
  )

type SlashOwner = {
  slash?: string
  variants?: { slash?: string }[]
}

// Every command an intent can show, from itself or its variants
export const intentSlashes = ({ slash, variants = [] }: SlashOwner) => [
  ...new Set(
    [slash, ...variants.map((variant) => variant.slash)].filter(
      (command) => command !== undefined,
    ),
  ),
]

const checkSlashes = (intents: SlashOwner[], ctx: z.RefinementCtx) => {
  const seen = new Set<string>()
  intents.forEach((intent, index) => {
    intentSlashes(intent).forEach((command) => {
      if (seen.has(command)) {
        ctx.addIssue({
          code: 'custom',
          message: `Duplicate slash command: ${command}`,
          path: [index],
        })
      }
      seen.add(command)
    })
  })
}

export const chatSchema = z.strictObject({
  avatar: publicPath,
  intro: localizedSchema,
  fallback: localizedSchema,
  help: z.strictObject({ reply: localizedSchema, steps: stepsSchema }),
  intents: z
    .array(intentSchema)
    .min(1)
    .superRefine(uniqueBy('intent id', (intent) => intent.id))
    .superRefine(checkSlashes)
    .superRefine(uniqueBy('chip order', (intent) => intent.chipOrder))
    .superRefine(checkFollowUps),
})

export type Localized = z.infer<typeof localizedSchema>
export type Profile = z.infer<typeof profileSchema>
export type SkillGroup = z.infer<typeof skillGroupSchema>
export type Experience = z.infer<typeof experienceSchema>
export type Project = z.infer<typeof projectSchema>
export type Education = z.infer<typeof educationSchema>
export type Certificate = z.infer<typeof certificateSchema>
export type Badge = z.infer<typeof badgeSchema>
export type Contact = z.infer<typeof contactSchema>
export type Portfolio = z.infer<typeof portfolioSchema>
export type ArtifactId = z.infer<typeof artifactIdSchema>
export type Intent = z.infer<typeof intentSchema>
export type IntentCitation = Intent['citations'][number]
export type AnchorCitation = z.infer<typeof anchorCitationSchema>
export type ContentCondition = z.infer<typeof contentConditionSchema>
export type Chat = z.infer<typeof chatSchema>
