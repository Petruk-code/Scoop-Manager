import { useCallback, useEffect, useState } from "react"
import type {
  CatalogApp,
  InstalledApp,
  ScoopBucket,
  ScoopStatus,
  Tema,
} from "../../shared/types"
import Dashboard from "./pages/Dashboard"
import Katalog from "./pages/Katalog"
import Panduan from "./pages/Panduan"
import Pengaturan from "./pages/Pengaturan"
import Terpasang from "./pages/Terpasang"
import Update from "./pages/Update"
import type { Halaman, Jalankan, Notifikasi } from "./types"

const NAVIGASI: { id: Halaman; label: string; simbol: string }[] = [
  { id: "dashboard", label: "Dashboard", simbol: "▦" },
  { id: "katalog", label: "Katalog App", simbol: "▤" },
  { id: "terpasang", label: "Terpasang", simbol: "◈" },
  { id: "update", label: "Update", simbol: "↻" },
  { id: "pengaturan", label: "Pengaturan", simbol: "⚙" },
  { id: "panduan", label: "Panduan", simbol: "?" },
]

export default function App() {
  const [halaman, setHalaman] = useState<Halaman>("dashboard")
  const [status, setStatus] = useState<ScoopStatus>({
    available: false,
    version: "memuat...",
  })
  const [catalog, setCatalog] = useState<CatalogApp[]>([])
  const [installed, setInstalled] = useState<InstalledApp[]>([])
  const [buckets, setBuckets] = useState<ScoopBucket[]>([])
  const [versiAplikasi, setVersiAplikasi] = useState("...")
  const [busy, setBusy] = useState<string | null>(null)
  const [notifikasi, setNotifikasi] = useState<Notifikasi | null>(null)
  const [tema, setTema] = useState<Tema>("sistem")

  const muat = useCallback(async () => {
    try {
      const [dataStatus, dataKatalog, dataTerpasang, dataBucket, versi] =
        await Promise.all([
          window.scoopApi.getScoopStatus(),
          window.scoopApi.getCatalog(),
          window.scoopApi.listInstalled(),
          window.scoopApi.listBuckets(),
          window.scoopApi.getAppVersion(),
        ])
      setStatus(dataStatus)
      setCatalog(dataKatalog)
      setInstalled(dataTerpasang)
      setBuckets(dataBucket)
      setVersiAplikasi(versi)
    } catch (error) {
      console.error("Gagal memuat data:", error)
      setStatus((sebelum) => ({ ...sebelum, available: false }))
    }
  }, [])

  useEffect(() => {
    void muat()
  }, [muat])

  const terapkanTema = useCallback((nilai: Tema) => {
    const gelapSistem =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
    const terang = nilai === "terang" || (nilai === "sistem" && !gelapSistem)
    document.documentElement.classList.toggle("tema-terang", terang)
  }, [])

  useEffect(() => {
    window.scoopApi
      .getTema()
      .then((nilai) => {
        setTema(nilai)
        terapkanTema(nilai)
      })
      .catch((error) => console.error("Gagal memuat tema:", error))
  }, [terapkanTema])

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return
    const media = window.matchMedia("(prefers-color-scheme: dark)")
    const onUbah = () => terapkanTema(tema)
    media.addEventListener("change", onUbah)
    return () => media.removeEventListener("change", onUbah)
  }, [tema, terapkanTema])

  const gantiTema = useCallback(
    async (nilai: Tema) => {
      try {
        const tersimpan = await window.scoopApi.setTema(nilai)
        setTema(tersimpan)
        terapkanTema(tersimpan)
        const label =
          tersimpan === "terang"
            ? "Terang"
            : tersimpan === "gelap"
              ? "Gelap"
              : "Sistem"
        setNotifikasi({
          teks: `Tema diubah ke ${label}.`,
          jenis: "sukses",
        })
      } catch (error) {
        setNotifikasi({
          teks: `Gagal menyimpan tema: ${String(error)}`,
          jenis: "gagal",
        })
      }
    },
    [terapkanTema],
  )

  const jalankan = useCallback<Jalankan>(
    async (label, aksi, sukses) => {
      setBusy(label)
      setNotifikasi(null)
      let berhasil = false

      try {
        const hasil = await aksi()
        berhasil = hasil.ok
        setNotifikasi({
          teks: berhasil
            ? sukses ?? `${label} berhasil.`
            : `${label} gagal: ${hasil.error ?? "lihat keluaran Scoop"}`,
          jenis: berhasil ? "sukses" : "gagal",
        })
      } catch (error) {
        setNotifikasi({
          teks: `${label} gagal: ${String(error)}`,
          jenis: "gagal",
        })
      } finally {
        setBusy(null)
        await muat()
      }

      return berhasil
    },
    [muat],
  )

  return (
    <div className="kerangka">
      <aside className="sidebar">
        <div className="brand">
          <span className="logo">S</span>
          <div>
            <strong>Scoop Manager</strong>
            <small>Pengelola aplikasi per-user</small>
          </div>
        </div>

        <nav className="navigasi" aria-label="Navigasi utama">
          {NAVIGASI.map((item) => (
            <button
              key={item.id}
              type="button"
              className={halaman === item.id ? "nav-item aktif" : "nav-item"}
              aria-current={halaman === item.id ? "page" : undefined}
              onClick={() => {
                setHalaman(item.id)
                setNotifikasi(null)
              }}
            >
              <span aria-hidden="true">{item.simbol}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <span
            className={
              status.available ? "status-titik aktif" : "status-titik"
            }
          >
            {status.available ? "Scoop tersedia" : "Scoop tidak ditemukan"}
          </span>
          <small>
            Aplikasi v{versiAplikasi} · Scoop v{status.version}
          </small>
        </div>
      </aside>

      <main className="konten">
        {notifikasi && (
          <div className={`notifikasi ${notifikasi.jenis}`}>
            <span>{notifikasi.teks}</span>
            <button
              type="button"
              aria-label="Tutup pesan"
              onClick={() => setNotifikasi(null)}
            >
              ×
            </button>
          </div>
        )}
        {busy && <div className="notifikasi info">Sedang menjalankan: {busy}...</div>}

        {halaman === "dashboard" && (
          <Dashboard
            status={status}
            catalog={catalog}
            installed={installed}
            buckets={buckets}
            onNavigasi={setHalaman}
          />
        )}
        {halaman === "katalog" && (
          <Katalog
            status={status}
            catalog={catalog}
            installed={installed}
            buckets={buckets}
            busy={busy}
            jalankan={jalankan}
            onBukaPengaturan={() => setHalaman("pengaturan")}
          />
        )}
        {halaman === "terpasang" && (
          <Terpasang
            status={status}
            catalog={catalog}
            installed={installed}
            busy={busy}
            jalankan={jalankan}
            onBukaKatalog={() => setHalaman("katalog")}
          />
        )}
        {halaman === "update" && (
          <Update
            status={status}
            buckets={buckets}
            busy={busy}
            jalankan={jalankan}
          />
        )}
        {halaman === "pengaturan" && (
          <Pengaturan
            status={status}
            buckets={buckets}
            busy={busy}
            jalankan={jalankan}
            tema={tema}
            gantiTema={gantiTema}
          />
        )}
        {halaman === "panduan" && <Panduan />}
      </main>
    </div>
  )
}
