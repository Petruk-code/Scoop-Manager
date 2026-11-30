import { app, BrowserWindow, clipboard, ipcMain } from "electron"
import { fileURLToPath } from "node:url"
import fs from "node:fs"
import path from "node:path"
import { scoopManager } from "./scoop"
import type { CatalogApp, Tema } from "../shared/types"

const devUrl = process.env.VITE_DEV_SERVER_URL
const rendererIndex = fileURLToPath(
  new URL("../renderer/index.html", import.meta.url),
)
const catalogPath = fileURLToPath(
  new URL("../../catalog/apps.json", import.meta.url),
)
const pengaturanPath = path.join(app.getPath("userData"), "settings.json")

function temaValid(nilai: unknown): nilai is Tema {
  return nilai === "sistem" || nilai === "terang" || nilai === "gelap"
}

function bacaTema(): Tema {
  try {
    const data = JSON.parse(fs.readFileSync(pengaturanPath, "utf8")) as {
      tema?: unknown
    }
    return temaValid(data.tema) ? data.tema : "sistem"
  } catch {
    return "sistem"
  }
}

function simpanTema(nilai: unknown): Tema {
  const tema = temaValid(nilai) ? nilai : "sistem"
  fs.mkdirSync(path.dirname(pengaturanPath), { recursive: true })
  fs.writeFileSync(
    pengaturanPath,
    JSON.stringify({ tema }, null, 2),
    "utf8",
  )
  return tema
}

function createWindow(): void {
  const window = new BrowserWindow({
    width: 1100,
    height: 720,
    minWidth: 800,
    minHeight: 600,
    title: "Scoop Manager",
    autoHideMenuBar: true,
    webPreferences: {
      preload: fileURLToPath(new URL("../preload/index.mjs", import.meta.url)),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  })

  if (devUrl) {
    void window.loadURL(devUrl)
  } else {
    void window.loadFile(rendererIndex)
  }
}

function readCatalog(): CatalogApp[] {
  try {
    const data = JSON.parse(fs.readFileSync(catalogPath, "utf8")) as {
      apps?: CatalogApp[]
    }
    return Array.isArray(data.apps) ? data.apps : []
  } catch (error) {
    console.error("Gagal membaca katalog:", error)
    return []
  }
}

function setupHandlers(): void {
  ipcMain.handle("get-app-version", () => app.getVersion())
  ipcMain.handle("get-catalog", () => readCatalog())

  ipcMain.handle("scoop-status", async () => {
    const available = await scoopManager.isAvailable()
    return {
      available,
      version: available ? await scoopManager.version() : "tidak tersedia",
    }
  })

  ipcMain.handle("scoop-list", async () => scoopManager.listDetailed())
  ipcMain.handle("scoop-buckets", async () => scoopManager.listBuckets())
  ipcMain.handle("scoop-install", async (_event, appId: string) =>
    scoopManager.install(appId),
  )
  ipcMain.handle("scoop-uninstall", async (_event, appId: string) =>
    scoopManager.uninstall(appId),
  )
  ipcMain.handle(
    "scoop-bucket-add",
    async (_event, name: string, source: string) =>
      scoopManager.addBucket(name, source),
  )
  ipcMain.handle("scoop-bucket-remove", async (_event, name: string) =>
    scoopManager.removeBucket(name),
  )
  ipcMain.handle("copy-text", async (_event, text: string) => {
    clipboard.writeText(text)
  })
  ipcMain.handle("scoop-update", async () => scoopManager.update())
  ipcMain.handle("scoop-update-all", async () => scoopManager.updateAll())
  ipcMain.handle("get-tema", () => bacaTema())
  ipcMain.handle("set-tema", (_event, nilai: unknown) => simpanTema(nilai))
}

app.whenReady().then(() => {
  setupHandlers()
  createWindow()

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on("window-all-closed", () => {
  if (process.platform !== "win32") app.quit()
})
