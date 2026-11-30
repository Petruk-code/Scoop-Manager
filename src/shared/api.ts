import type {
  CatalogApp,
  CommandResult,
  InstalledApp,
  ScoopBucket,
  ScoopStatus,
} from "./types"

export interface ScoopApi {
  getAppVersion: () => Promise<string>
  getScoopStatus: () => Promise<ScoopStatus>
  listInstalled: () => Promise<InstalledApp[]>
  listBuckets: () => Promise<ScoopBucket[]>
  getCatalog: () => Promise<CatalogApp[]>
  install: (appId: string) => Promise<CommandResult>
  uninstall: (appId: string) => Promise<CommandResult>
  addBucket: (name: string, source: string) => Promise<CommandResult>
  removeBucket: (name: string) => Promise<CommandResult>
  update: () => Promise<CommandResult>
  updateAll: () => Promise<CommandResult>
  copyText: (text: string) => Promise<void>
}

declare global {
  interface Window {
    scoopApi: ScoopApi
  }
}
