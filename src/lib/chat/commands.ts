import { ARTIFACT_FILES, CV_COMMAND } from '@/lib/chat/artifacts'
import type { ResolvedIntent } from '@/lib/content/load'
import type { ArtifactId } from '@/lib/content/schemas'

export type SlashCommand =
  | { kind: 'intent'; command: string; intentId: string; artifact: ArtifactId }
  | { kind: 'cv'; command: string }

type CommandIntent = Pick<ResolvedIntent, 'id' | 'artifact' | 'slash'>

const ARTIFACT_ORDER = Object.keys(ARTIFACT_FILES) as ArtifactId[]

// The design lists the CV download just before the everything view
const CV_BEFORE: ArtifactId = 'everything'

const orderOf = (command: SlashCommand) => {
  const artifact = command.kind === 'cv' ? CV_BEFORE : command.artifact
  const offset = command.kind === 'cv' ? -0.5 : 0
  return ARTIFACT_ORDER.indexOf(artifact) + offset
}

export const listCommands = (
  intents: readonly CommandIntent[],
): SlashCommand[] => {
  const fromIntents = intents.flatMap(({ id, artifact, slash }) =>
    slash
      ? [{ kind: 'intent' as const, command: slash, intentId: id, artifact }]
      : [],
  )
  const cv: SlashCommand = { kind: 'cv', command: CV_COMMAND }
  return [...fromIntents, cv].sort((a, b) => orderOf(a) - orderOf(b))
}

export const isSlashQuery = (input: string) => /^\/\S*$/.test(input)

export const filterCommands = (
  commands: readonly SlashCommand[],
  input: string,
) => {
  const query = input.toLowerCase()
  return commands.filter(({ command }) => command.startsWith(query))
}

export const moveHighlight = (index: number, delta: number, count: number) =>
  count === 0 ? 0 : (((index + delta) % count) + count) % count
