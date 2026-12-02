import type { ComponentType } from 'react'
import DiplomaticArt from '@/components/artifacts/projects/artwork/DiplomaticArt'
import EmployeeDashboardArt from '@/components/artifacts/projects/artwork/EmployeeDashboardArt'
import LineupArt from '@/components/artifacts/projects/artwork/LineupArt'
import SettingConfiguratorArt from '@/components/artifacts/projects/artwork/SettingConfiguratorArt'
import WatchlistArt from '@/components/artifacts/projects/artwork/WatchlistArt'

export const PROJECT_ARTWORK: Partial<Record<string, ComponentType>> = {
  lineup: LineupArt,
  'watchlist-picker': WatchlistArt,
  'diplomatic-interactions': DiplomaticArt,
  'setting-configurator': SettingConfiguratorArt,
  'employee-dashboard': EmployeeDashboardArt,
}
