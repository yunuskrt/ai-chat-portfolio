import type { ComponentType } from 'react'
import AgentTemplateArt from '@/components/artifacts/projects/artwork/AgentTemplateArt'
import AiChatPortfolioArt from '@/components/artifacts/projects/artwork/AiChatPortfolioArt'
import DevVaultArt from '@/components/artifacts/projects/artwork/DevVaultArt'
import DiplomaticArt from '@/components/artifacts/projects/artwork/DiplomaticArt'
import LegacyRunArt from '@/components/artifacts/projects/artwork/LegacyRunArt'
import LineupArt from '@/components/artifacts/projects/artwork/LineupArt'
import WatchlistArt from '@/components/artifacts/projects/artwork/WatchlistArt'
import WorldCupArt from '@/components/artifacts/projects/artwork/WorldCupArt'

export const PROJECT_ARTWORK: Partial<Record<string, ComponentType>> = {
  'dev-vault': DevVaultArt,
  'ai-chat-portfolio': AiChatPortfolioArt,
  'vibe-templates': AgentTemplateArt,
  lineup: LineupArt,
  'legacy-run': LegacyRunArt,
  'diplomatic-interactions': DiplomaticArt,
  'watchlist-picker': WatchlistArt,
  'world-cup-api': WorldCupArt,
}
