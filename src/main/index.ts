import { app, BrowserWindow, ipcMain } from "electron"
import { fileURLToPath } from "node:url"

const devUrl = process.env.VITE_DEV_SERVER_URL
const rendererIndex = fileURLToPath(
  new URL("../renderer/index.html", import.meta.url),
)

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

app.whenReady().then(() => {
  ipcMain.handle("get-app-version", () => app.getVersion())
  createWindow()

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on("window-all-closed", () => {
  if (process.platform !== "win32") app.quit()
})
