import { describe, expect, it } from "vitest"
import {
  buildScoopArgs,
  isSafeBucketName,
  isSafeScoopId,
  isValidBucketSource,
  parseScoopBuckets,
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

describe("validator bucket", () => {
  it("menerima nama bucket yang aman", () => {
    expect(isSafeBucketName("scoop-manager")).toBe(true)
    expect(isSafeBucketName("main")).toBe(true)
  })

  it("menolak nama bucket berbahaya", () => {
    expect(isSafeBucketName("../evil")).toBe(false)
    expect(isSafeBucketName("nama bucket")).toBe(false)
    expect(isSafeBucketName("-awal")).toBe(false)
  })

  it("hanya menerima sumber https", () => {
    expect(isValidBucketSource("https://github.com/Petruk-code/Scoop-bucket")).toBe(true)
    expect(isValidBucketSource("http://example.com/bucket")).toBe(false)
    expect(isValidBucketSource("file:///C:/evil")).toBe(false)
    expect(isValidBucketSource("bukan url")).toBe(false)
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

describe("parseScoopBuckets", () => {
  it("mengambil daftar bucket dari JSON scoop export", () => {
    const raw = JSON.stringify({
      apps: [],
      buckets: [
        {
          Name: "main",
          Source: "https://github.com/ScoopInstaller/Main",
          Updated: {
            value: "/Date(1795999600000)/",
            DisplayHint: 2,
            DateTime: "Monday, November 30, 2026 7:46:40 AM",
          },
          Manifests: 1730,
        },
        { Source: "https://example.com" },
      ],
    })

    expect(parseScoopBuckets(raw)).toEqual([
      {
        name: "main",
        source: "https://github.com/ScoopInstaller/Main",
        updated: "Monday, November 30, 2026 7:46:40 AM",
        manifests: 1730,
      },
    ])
  })

  it("mengembalikan array kosong untuk JSON rusak", () => {
    expect(parseScoopBuckets("bukan json")).toEqual([])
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
