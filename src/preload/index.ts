import { contextBridge, ipcRenderer } from "electron"
import type { ScoopApi } from "../shared/api"

const api: ScoopApi = {
  getAppVersion: () => ipcRenderer.invoke("get-app-version"),
}

contextBridge.exposeInMainWorld("scoopApi", api)
