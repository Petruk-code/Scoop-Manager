import type {
  CatalogApp,
  CommandResult,
  InstalledApp,
  ScoopStatus,
} from "./types"

export interface ScoopApi {
  getAppVersion: () => Promise<string>
  getScoopStatus: () => Promise<ScoopStatus>
  listInstalled: () => Promise<InstalledApp[]>
  getCatalog: () => Promise<CatalogApp[]>
  install: (appId: string) => Promise<CommandResult>
  uninstall: (appId: string) => Promise<CommandResult>
  update: () => Promise<CommandResult>
  updateAll: () => Promise<CommandResult>
}

declare global {
  interface Window {
    scoopApi: ScoopApi
  }
}
