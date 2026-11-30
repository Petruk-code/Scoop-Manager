import { describe, expect, it } from "vitest"
import {
  buildScoopArgs,
  isSafeScoopId,
  parseScoopExport,
} from "../scoop"

describe("isSafeScoopId", () => {
  it("menerima ID bucket dan ID polos", () => {
    expect(isSafeScoopId("git")).toBe(true)
    expect(isSafeScoopId("extras/vscode")).toBe(true)
  })

  it("menolak ID berbahaya", () => {
    expect(isSafeScoopId("../evil")).toBe(false)
    expect(isSafeScoopId("/abs")).toBe(false)
    expect(isSafeScoopId("foo bar")).toBe(false)
    expect(isSafeScoopId("foo&bar")).toBe(false)
    expect(isSafeScoopId("foo/")).toBe(false)
  })
})

describe("parseScoopExport", () => {
  it("mengambil daftar aplikasi dari JSON scoop export", () => {
    const raw = JSON.stringify({
      buckets: [],
      apps: [
        { Name: "git", Version: "2.56.1", Source: "main", Updated: "2026-11-25" },
        { Version: "1.0" },
      ],
    })

    expect(parseScoopExport(raw)).toEqual([
      {
        name: "git",
        version: "2.56.1",
        source: "main",
        updated: "2026-11-25",
      },
    ])
  })

  it("mengembalikan array kosong untuk JSON rusak", () => {
    expect(parseScoopExport("bukan json")).toEqual([])
  })
})

describe("buildScoopArgs", () => {
  it("memanggil scoop.ps1 lewat PowerShell tanpa shell", () => {
    const args = buildScoopArgs(["install", "git"])

    expect(args.slice(0, 4)).toEqual([
      "-NoProfile",
      "-ExecutionPolicy",
      "Bypass",
      "-File",
    ])
    expect(args[4]).toMatch(/scoop\.ps1$/)
    expect(args.slice(5)).toEqual(["install", "git"])
  })
})
