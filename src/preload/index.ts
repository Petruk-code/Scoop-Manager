import { contextBridge, ipcRenderer } from "electron"
import type { ScoopApi } from "../shared/api"

const api: ScoopApi = {
  getAppVersion: () => ipcRenderer.invoke("get-app-version"),
  getScoopStatus: () => ipcRenderer.invoke("scoop-status"),
  listInstalled: () => ipcRenderer.invoke("scoop-list"),
  listBuckets: () => ipcRenderer.invoke("scoop-buckets"),
  getCatalog: () => ipcRenderer.invoke("get-catalog"),
  install: (appId) => ipcRenderer.invoke("scoop-install", appId),
  uninstall: (appId) => ipcRenderer.invoke("scoop-uninstall", appId),
  addBucket: (name, source) =>
    ipcRenderer.invoke("scoop-bucket-add", name, source),
  removeBucket: (name) => ipcRenderer.invoke("scoop-bucket-remove", name),
  update: () => ipcRenderer.invoke("scoop-update"),
  updateAll: () => ipcRenderer.invoke("scoop-update-all"),
  copyText: (text) => ipcRenderer.invoke("copy-text", text),
  getTema: () => ipcRenderer.invoke("get-tema"),
  setTema: (tema) => ipcRenderer.invoke("set-tema", tema),
}

contextBridge.exposeInMainWorld("scoopApi", api)
