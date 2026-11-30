import { contextBridge, ipcRenderer } from "electron"
import type { ScoopApi } from "../shared/api"

const api: ScoopApi = {
  getAppVersion: () => ipcRenderer.invoke("get-app-version"),
  getScoopStatus: () => ipcRenderer.invoke("scoop-status"),
  listInstalled: () => ipcRenderer.invoke("scoop-list"),
  getCatalog: () => ipcRenderer.invoke("get-catalog"),
  install: (appId) => ipcRenderer.invoke("scoop-install", appId),
  uninstall: (appId) => ipcRenderer.invoke("scoop-uninstall", appId),
  update: () => ipcRenderer.invoke("scoop-update"),
  updateAll: () => ipcRenderer.invoke("scoop-update-all"),
}

contextBridge.exposeInMainWorld("scoopApi", api)
