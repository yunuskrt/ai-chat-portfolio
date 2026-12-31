import { describe, expect, it } from 'vitest'
import { buildKnowledge } from '@/lib/agent/knowledge'
import { buildSystemPrompt } from '@/lib/agent/prompt'
import { MAX_CITATIONS } from '@/lib/agent/tools'
import { getPortfolio, type ResolvedPortfolio } from '@/lib/content/load'

const base = getPortfolio('en')

const CREDENTIAL = {
  id: 'cred',
  name: 'Credential',
  issuer: 'Issuer',
  date: '2026-01',
  purpose: 'Why I took it',
  skills: ['Python'],
  image: '/credentials/cred.webp',
  pdf: '/credentials/cred.pdf',
  verifyUrl: 'https://example.com/verify',
}

const withContent = (
  changes: Partial<ResolvedPortfolio>,
): ResolvedPortfolio => ({ ...base, ...changes })

describe('buildKnowledge', () => {
  it('leaves out sections with an empty list', () => {
    const knowledge = buildKnowledge(withContent({ certificates: [] }))
    expect(knowledge.sections).not.toContain('certificates')
    expect(knowledge.sections).toContain('profile')
    expect(knowledge.sections).toContain('contact')
  })

  it('never includes the phone number (D06)', () => {
    const portfolio = withContent({
      contact: { ...base.contact, phone: '+90 555 000 00 00' },
    })
    const contact = buildKnowledge(portfolio).readSection('contact')
    expect(contact).not.toContain('phone')
    expect(contact).not.toContain('555')
    expect(contact).toContain(base.contact.email)
  })

  it('leaves the photo and CV paths out of the profile', () => {
    const profile = JSON.parse(buildKnowledge(base).readSection('profile'))
    expect(profile).not.toHaveProperty('photo')
    expect(profile).not.toHaveProperty('cv')
    expect(profile.name).toBe(base.profile.name)
  })

  it('reads badges only while there is one', () => {
    const empty = buildKnowledge(withContent({ badges: [] }))
    expect(empty.sections).not.toContain('badges')
    const full = buildKnowledge(withContent({ badges: [CREDENTIAL] }))
    const { sections } = full
    expect(sections.indexOf('badges')).toBe(sections.indexOf('contact') - 1)
  })

  it.each(['certificates', 'badges'] as const)(
    'leaves the image and PDF paths out of %s',
    (section) => {
      const knowledge = buildKnowledge(withContent({ [section]: [CREDENTIAL] }))
      const [item] = JSON.parse(knowledge.readSection(section))
      expect(item).not.toHaveProperty('image')
      expect(item).not.toHaveProperty('pdf')
      expect(item).toMatchObject({
        id: 'cred',
        verifyUrl: CREDENTIAL.verifyUrl,
      })
    },
  )

  it('reads a section as the resolved content for the locale', () => {
    const tr = getPortfolio('tr')
    const projects = JSON.parse(buildKnowledge(tr).readSection('projects'))
    expect(projects[0].summary).toBe(tr.projects[0].summary)
  })
})

describe('buildSystemPrompt', () => {
  it('names badges as a topic only while there are some', () => {
    const empty = buildKnowledge(withContent({ badges: [] }))
    expect(buildSystemPrompt('en', empty)).not.toMatch(/badge/i)
    const full = buildKnowledge(withContent({ badges: [CREDENTIAL] }))
    expect(buildSystemPrompt('en', full)).toContain(
      'badges and contact details',
    )
  })

  it('names every available section and no empty one', () => {
    const knowledge = buildKnowledge(withContent({ certificates: [] }))
    const prompt = buildSystemPrompt('en', knowledge)
    knowledge.sections.forEach((section) => expect(prompt).toContain(section))
    expect(prompt).not.toMatch(/can read: .*certificates/)
  })

  it('names certificates as a topic only while there are some', () => {
    const empty = buildKnowledge(withContent({ certificates: [] }))
    expect(buildSystemPrompt('en', empty)).not.toMatch(/certificate/i)
    const certificate = {
      id: 'cert',
      name: 'Cert',
      issuer: 'Issuer',
      date: '2026-01',
      verifyUrl: 'https://example.com/verify',
      purpose: 'Why I took it',
      skills: ['Python'],
      image: '/credentials/cert.webp',
    }
    const full = buildKnowledge(withContent({ certificates: [certificate] }))
    expect(buildSystemPrompt('en', full)).toContain(
      'education, certificates and contact details',
    )
  })

  it('reads every section with evidence for a topic question', () => {
    const topicRule = (changes: Partial<ResolvedPortfolio>) =>
      buildSystemPrompt('en', buildKnowledge(withContent(changes)))
        .split('\n')
        .find((line) => line.includes('topic, skill area or technology'))
    expect(topicRule({ certificates: [], badges: [] })).toContain(
      'can hold evidence: skills, projects and experience.',
    )
    expect(
      topicRule({ certificates: [CREDENTIAL], badges: [CREDENTIAL] }),
    ).toContain(
      'can hold evidence: skills, projects, experience, certificates and badges.',
    )
  })

  it('opens a view only when it adds to the reply', () => {
    const prompt = (changes: Partial<ResolvedPortfolio>) =>
      buildSystemPrompt('en', buildKnowledge(withContent(changes)))
    const bare = prompt({ certificates: [], badges: [] })
    expect(bare).toContain('Call show_artifact at most once')
    expect(bare).toContain(
      'shows more than the reply, as for skills, projects, experience, education and contact details.',
    )
    expect(
      prompt({ certificates: [CREDENTIAL], badges: [CREDENTIAL] }),
    ).toContain('education, certificates, badges and contact details.')
  })

  it('skips the view for a short fact', () => {
    const rule = buildSystemPrompt('en', buildKnowledge(base))
      .split('\n')
      .find((line) => line.includes('short fact'))
    expect(rule).toContain('name, location, spoken languages or interests')
    expect(rule).toContain('do not call show_artifact')
  })

  it('focuses the one item a question is about, and nothing else', () => {
    const focusRule = (changes: Partial<ResolvedPortfolio>) =>
      buildSystemPrompt('en', buildKnowledge(withContent(changes)))
        .split('\n')
        .find((line) => line.includes('set focus to it'))
    expect(focusRule({ certificates: [], badges: [] })).toContain(
      'about one item, such as one project or role,',
    )
    expect(
      focusRule({ certificates: [CREDENTIAL], badges: [CREDENTIAL] }),
    ).toContain('such as one project, role, certificate or badge,')
    expect(focusRule({})).toContain(
      'including a topic, a whole section or no answer, sets focus to null',
    )
  })

  it('cites up to the limit from any view, as chips only', () => {
    const prompt = buildSystemPrompt('en', buildKnowledge(base))
    expect(prompt).toContain(`cite up to ${MAX_CITATIONS} items`)
    expect(prompt).toContain('from any view')
    expect(prompt).toContain(
      'Never write anchors, file names or citation marks',
    )
    expect(prompt).toContain(
      'show_artifact for contact with found set to false',
    )
  })

  it('answers in the page language', () => {
    const knowledge = buildKnowledge(base)
    expect(buildSystemPrompt('tr', knowledge)).toContain('answer in Turkish')
    expect(buildSystemPrompt('fr', knowledge)).toContain('answer in French')
  })

  it('is the same for every request in a locale (cached input)', () => {
    const knowledge = buildKnowledge(base)
    expect(buildSystemPrompt('en', knowledge)).toBe(
      buildSystemPrompt('en', knowledge),
    )
  })
})

describe('buildSystemPrompt register', () => {
  const knowledge = buildKnowledge(base)

  it('speaks in the first person, like the prewritten replies', () => {
    expect(buildSystemPrompt('en', knowledge)).toContain('first person')
  })

  it('matches the register of chat.json in Turkish and French', () => {
    expect(buildSystemPrompt('tr', knowledge)).toContain('"sen"')
    expect(buildSystemPrompt('fr', knowledge)).toContain('"vous"')
    expect(buildSystemPrompt('en', knowledge)).not.toMatch(/"sen"|"vous"/)
  })
})
