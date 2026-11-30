import { spawn } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import type {
  CommandResult,
  InstalledApp,
  PackageManager,
} from "../shared/types"

const SAFE_ID = /^[a-zA-Z0-9._/-]+$/

export function isSafeScoopId(id: string): boolean {
  return (
    SAFE_ID.test(id) &&
    !id.includes("..") &&
    !id.startsWith("/") &&
    !id.endsWith("/")
  )
}

export function getScoopScript(): string {
  const root = process.env.SCOOP || path.join(os.homedir(), "scoop")
  return path.join(root, "shims", "scoop.ps1")
}

export function buildScoopArgs(args: string[]): string[] {
  return [
    "-NoProfile",
    "-ExecutionPolicy",
    "Bypass",
    "-File",
    getScoopScript(),
    ...args,
  ]
}

function runScoop(args: string[]): Promise<CommandResult> {
  return new Promise((resolve) => {
    let stdout = ""
    let stderr = ""
    let child

    try {
      child = spawn("powershell.exe", buildScoopArgs(args), {
        shell: false,
        windowsHide: true,
        stdio: ["ignore", "pipe", "pipe"],
      })
    } catch (error) {
      resolve({
        ok: false,
        error: error instanceof Error ? error.message : String(error),
      })
      return
    }

    child.stdout?.setEncoding("utf8")
    child.stderr?.setEncoding("utf8")
    child.stdout?.on("data", (chunk: string) => {
      stdout += chunk
    })
    child.stderr?.on("data", (chunk: string) => {
      stderr += chunk
    })
    let selesai = false

    const pengaman = setTimeout(() => {
      if (selesai) return
      selesai = true
      child.kill()
      resolve({
        ok: false,
        error: "Scoop tidak merespons dalam 60 detik",
        stdout,
        stderr,
      })
    }, 60_000)

    const selesaikan = (code: number | null, error?: string) => {
      if (selesai) return
      selesai = true
      clearTimeout(pengaman)
      resolve({
        ok: code === 0,
        stdout,
        stderr,
        error:
          code === 0
            ? undefined
            : error ?? `Scoop keluar dengan kode ${code ?? "tidak diketahui"}`,
      })
    }

    child.on("error", (error) => selesaikan(null, error.message))
    child.on("exit", (code) => selesaikan(code))
  })
}

export function parseScoopExport(raw: string): InstalledApp[] {
  try {
    const data = JSON.parse(raw) as { apps?: unknown }
    const apps = Array.isArray(data?.apps) ? data.apps : []

    return apps
      .filter((item): item is Record<string, unknown> => {
        return !!item && typeof item === "object" && typeof item.Name === "string"
      })
      .map((item) => ({
        name: String(item.Name),
        version: String(item.Version ?? ""),
        source: String(item.Source ?? ""),
        updated: typeof item.Updated === "string" ? item.Updated : undefined,
      }))
  } catch {
    return []
  }
}

export class ScoopAdapter implements PackageManager {
  readonly id = "scoop" as const

  async isAvailable(): Promise<boolean> {
    if (!fs.existsSync(getScoopScript())) return false
    return (await runScoop(["--version"])).ok
  }

  async version(): Promise<string> {
    const result = await runScoop(["--version"])
    if (!result.ok) return "tidak tersedia"
    const output = result.stdout ?? ""
    const versi = output.match(/\bv?(\d+\.\d+(?:\.\d+)?)\b/)
    return versi?.[1] ?? "tidak diketahui"
  }

  async install(appId: string): Promise<CommandResult> {
    if (!isSafeScoopId(appId)) {
      return { ok: false, error: "ID aplikasi tidak valid" }
    }
    return runScoop(["install", appId])
  }

  async uninstall(appId: string): Promise<CommandResult> {
    if (!isSafeScoopId(appId)) {
      return { ok: false, error: "ID aplikasi tidak valid" }
    }
    return runScoop(["uninstall", appId])
  }

  async list(): Promise<string[]> {
    return (await this.listDetailed()).map((app) => app.name)
  }

  async listDetailed(): Promise<InstalledApp[]> {
    const result = await runScoop(["export"])
    return result.ok ? parseScoopExport(result.stdout ?? "") : []
  }

  async update(): Promise<CommandResult> {
    return runScoop(["update"])
  }

  async updateAll(): Promise<CommandResult> {
    return runScoop(["update", "*"])
  }
}

export const scoopManager = new ScoopAdapter()
