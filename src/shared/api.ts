export interface ScoopApi {
  getAppVersion: () => Promise<string>
}

declare global {
  interface Window {
    scoopApi: ScoopApi
  }
}
