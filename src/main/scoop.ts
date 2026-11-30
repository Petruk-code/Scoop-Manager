import { spawn } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import type {
  CommandResult,
  InstalledApp,
  PackageManager,
  ScoopBucket,
} from "../shared/types"

const SAFE_ID = /^[a-zA-Z0-9._/-]+$/
const BUCKET_NAME = /^[a-zA-Z0-9][a-zA-Z0-9._-]*$/

export function isSafeScoopId(id: string): boolean {
  return (
    SAFE_ID.test(id) &&
    !id.includes("..") &&
    !id.startsWith("/") &&
    !id.endsWith("/")
  )
}

export function isSafeBucketName(name: string): boolean {
  return BUCKET_NAME.test(name) && !name.includes("..")
}

export function isValidBucketSource(source: string): boolean {
  try {
    const url = new URL(source)
    return url.protocol === "https:" && Boolean(url.hostname)
  } catch {
    return false
  }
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

function bacaTanggal(nilai: unknown): string | undefined {
  if (typeof nilai === "string") return nilai
  if (!nilai || typeof nilai !== "object") return undefined

  const objek = nilai as Record<string, unknown>
  if (typeof objek.DateTime === "string") return objek.DateTime
  if (typeof objek.value === "string") return objek.value
  return undefined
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
        updated: bacaTanggal(item.Updated),
      }))
  } catch {
    return []
  }
}

export function parseScoopBuckets(raw: string): ScoopBucket[] {
  try {
    const data = JSON.parse(raw) as { buckets?: unknown }
    const buckets = Array.isArray(data?.buckets) ? data.buckets : []

    return buckets
      .filter((item): item is Record<string, unknown> => {
        return !!item && typeof item === "object" && typeof item.Name === "string"
      })
      .map((item) => ({
        name: String(item.Name),
        source: String(item.Source ?? ""),
        updated: bacaTanggal(item.Updated),
        manifests:
          typeof item.Manifests === "number" ? item.Manifests : undefined,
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

  async listBuckets(): Promise<ScoopBucket[]> {
    const result = await runScoop(["export"])
    return result.ok ? parseScoopBuckets(result.stdout ?? "") : []
  }

  async addBucket(name: string, source: string): Promise<CommandResult> {
    if (!isSafeBucketName(name)) {
      return { ok: false, error: "Nama bucket tidak valid" }
    }
    if (!isValidBucketSource(source)) {
      return { ok: false, error: "Sumber bucket harus berupa URL https" }
    }
    return runScoop(["bucket", "add", name, source])
  }

  async removeBucket(name: string): Promise<CommandResult> {
    if (!isSafeBucketName(name)) {
      return { ok: false, error: "Nama bucket tidak valid" }
    }
    return runScoop(["bucket", "rm", name])
  }

  async update(): Promise<CommandResult> {
    return runScoop(["update"])
  }

  async updateAll(): Promise<CommandResult> {
    return runScoop(["update", "*"])
  }
}

export const scoopManager = new ScoopAdapter()
