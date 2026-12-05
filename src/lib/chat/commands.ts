import { LOCALES, type Locale } from '@/i18n/locales'
import {
  ARTIFACT_FILES,
  CV_COMMAND,
  HELP_COMMAND,
  LANG_COMMAND,
  THEME_COMMAND,
} from '@/lib/chat/artifacts'
import type { ResolvedIntent } from '@/lib/content/load'
import type { ArtifactId } from '@/lib/content/schemas'
import { THEME_PREFERENCES, type ThemePreference } from '@/lib/theme/preference'

export type SlashCommand =
  | { kind: 'intent'; command: string; intentId: string; artifact: ArtifactId }
  | { kind: 'cv'; command: string }
  | { kind: 'help'; command: string }
  | { kind: 'theme'; command: string; theme: ThemePreference }
  | { kind: 'lang'; command: string; locale: Locale }

type CommandIntent = Pick<ResolvedIntent, 'id' | 'artifact' | 'slash'>

const ARTIFACT_ORDER = Object.keys(ARTIFACT_FILES) as ArtifactId[]

// The design lists the CV download just before the everything view
const CV_BEFORE: ArtifactId = 'everything'

// Commands that take one argument keep the menu open after a space
const ARGUMENT_COMMANDS: readonly string[] = [THEME_COMMAND, LANG_COMMAND]

export const CV_SLASH = {
  kind: 'cv',
  command: CV_COMMAND,
} as const satisfies SlashCommand

export const HELP_SLASH = {
  kind: 'help',
  command: HELP_COMMAND,
} as const satisfies SlashCommand

export const themeCommand = (theme: ThemePreference): SlashCommand => ({
  kind: 'theme',
  command: `${THEME_COMMAND} ${theme}`,
  theme,
})

export const langCommand = (locale: Locale): SlashCommand => ({
  kind: 'lang',
  command: `${LANG_COMMAND} ${locale}`,
  locale,
})

type ArtifactCommand = Extract<SlashCommand, { kind: 'intent' | 'cv' }>

const orderOf = (command: ArtifactCommand) => {
  const artifact = command.kind === 'cv' ? CV_BEFORE : command.artifact
  const offset = command.kind === 'cv' ? -0.5 : 0
  return ARTIFACT_ORDER.indexOf(artifact) + offset
}

const artifactCommands = (
  intents: readonly CommandIntent[],
): ArtifactCommand[] => {
  const fromIntents = intents.flatMap(({ id, artifact, slash }) =>
    slash
      ? [{ kind: 'intent' as const, command: slash, intentId: id, artifact }]
      : [],
  )
  return [...fromIntents, CV_SLASH].sort((a, b) => orderOf(a) - orderOf(b))
}

export const listCommands = (
  intents: readonly CommandIntent[],
  locale: Locale,
): SlashCommand[] => [
  ...artifactCommands(intents),
  HELP_SLASH,
  ...THEME_PREFERENCES.map(themeCommand),
  ...LOCALES.filter((other) => other !== locale).map(langCommand),
]

export const isSlashQuery = (input: string) => {
  if (/^\/\S*$/.test(input)) return true
  const withArgument = /^(\/\S+) \S*$/.exec(input)
  return (
    withArgument !== null &&
    ARGUMENT_COMMANDS.includes(withArgument[1].toLowerCase())
  )
}

export const filterCommands = (
  commands: readonly SlashCommand[],
  input: string,
) => {
  const query = input.toLowerCase()
  return commands.filter(({ command }) => command.startsWith(query))
}

export const moveHighlight = (index: number, delta: number, count: number) =>
  count === 0 ? 0 : (((index + delta) % count) + count) % count
