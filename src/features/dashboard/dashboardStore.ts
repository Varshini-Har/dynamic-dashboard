import { storage } from '../../storage/storage'
import type { DashboardConfig } from './types'

const STORAGE_KEY = 'halleyx.dashboard.config'

export const dashboardStore = {
  load(): DashboardConfig | null {
    return storage.get<DashboardConfig>(STORAGE_KEY)
  },
  save(cfg: DashboardConfig) {
    storage.set(STORAGE_KEY, cfg)
  },
  clear() {
    storage.remove(STORAGE_KEY)
  },
}

