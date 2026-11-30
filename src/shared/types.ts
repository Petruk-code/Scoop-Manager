export type ManagerId = "scoop"

export type Tema = "sistem" | "terang" | "gelap"

export interface CommandResult {
  ok: boolean
  stdout?: string
  stderr?: string
  error?: string
}

export interface PackageManager {
  id: ManagerId
  isAvailable(): Promise<boolean>
  install(appId: string): Promise<CommandResult>
  uninstall(appId: string): Promise<CommandResult>
  list(): Promise<string[]>
  listBuckets(): Promise<ScoopBucket[]>
  addBucket(name: string, source: string): Promise<CommandResult>
  removeBucket(name: string): Promise<CommandResult>
  updateAll(): Promise<CommandResult>
}

export interface CatalogApp {
  name: string
  scoopId: string
  bucket: string
  category: string
  info: string
  website: string
  icon: string
}

export interface InstalledApp {
  name: string
  version: string
  source: string
  updated?: string
}

export interface ScoopBucket {
  name: string
  source: string
  updated?: string
  manifests?: number
}

export interface ScoopStatus {
  available: boolean
  version: string
}
