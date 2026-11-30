export type ManagerId = "scoop"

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
