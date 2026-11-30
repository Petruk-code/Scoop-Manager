import { useCallback, useEffect, useState } from "react"
import type {
  CatalogApp,
  CommandResult,
  InstalledApp,
  ScoopStatus,
} from "../../shared/types"

function namaDariId(scoopId: string): string {
  return scoopId.split("/").pop() ?? scoopId
}

export default function App() {
  const [status, setStatus] = useState<ScoopStatus>({
    available: false,
    version: "memuat...",
  })
  const [catalog, setCatalog] = useState<CatalogApp[]>([])
  const [installed, setInstalled] = useState<InstalledApp[]>([])
  const [busy, setBusy] = useState<string | null>(null)
  const [pesan, setPesan] = useState("")

  const muat = useCallback(async () => {
    const [dataStatus, dataKatalog, dataTerpasang] = await Promise.all([
      window.scoopApi.getScoopStatus(),
      window.scoopApi.getCatalog(),
      window.scoopApi.listInstalled(),
    ])
    setStatus(dataStatus)
    setCatalog(dataKatalog)
    setInstalled(dataTerpasang)
  }, [])

  useEffect(() => {
    void muat()
  }, [muat])

  async function jalankan(label: string, aksi: () => Promise<CommandResult>) {
    setBusy(label)
    setPesan("")
    try {
      const hasil = await aksi()
      setPesan(
        hasil.ok
          ? `${label} berhasil.`
          : `${label} gagal: ${hasil.error ?? "lihat keluaran Scoop"}`,
      )
    } catch (error) {
      setPesan(`${label} gagal: ${String(error)}`)
    } finally {
      setBusy(null)
      await muat()
    }
  }

  const sudahTerpasang = (scoopId: string): boolean => {
    const nama = namaDariId(scoopId).toLowerCase()
    return installed.some((app) => app.name.toLowerCase() === nama)
  }

  return (
    <div className="aplikasi">
      <header className="header">
        <div>
          <h1>Scoop Manager</h1>
          <p className="subjudul">Kelola aplikasi tanpa hak admin.</p>
        </div>
        <div className="status">
          <span className={status.available ? "lencana hijau" : "lencana merah"}>
            {status.available ? "Scoop tersedia" : "Scoop tidak ditemukan"}
          </span>
          <span className="versi">v{status.version}</span>
        </div>
      </header>

      {!status.available && (
        <div className="peringatan">
          Scoop belum terpasang atau tidak ditemukan di lokasi
          <code> ~\scoop\shims\scoop.ps1</code>. Pasang Scoop terlebih dahulu
          lewat PowerShell, lalu muat ulang aplikasi ini.
        </div>
      )}

      <div className="toolbar">
        <button
          type="button"
          disabled={busy !== null}
          onClick={() =>
            void jalankan("Update bucket", () => window.scoopApi.update())
          }
        >
          Update bucket
        </button>
        <button
          type="button"
          disabled={busy !== null}
          onClick={() =>
            void jalankan("Update semua aplikasi", () =>
              window.scoopApi.updateAll(),
            )
          }
        >
          Update semua aplikasi
        </button>
      </div>

      {pesan && <div className="pesan">{pesan}</div>}
      {busy && <div className="pesan">Sedang menjalankan: {busy}...</div>}

      <section>
        <h2>Katalog aplikasi</h2>
        <div className="grid">
          {catalog.map((app) => {
            const terpasang = sudahTerpasang(app.scoopId)
            return (
              <article className="kartu-app" key={app.scoopId}>
                <h3>{app.name}</h3>
                <p className="info">{app.info}</p>
                <p className="meta">
                  {app.bucket} · <code>{app.scoopId}</code>
                </p>
                <div className="aksi">
                  <button
                    type="button"
                    disabled={busy !== null || !status.available}
                    onClick={() =>
                      void jalankan(`Install ${app.name}`, () =>
                        window.scoopApi.install(app.scoopId),
                      )
                    }
                  >
                    Install
                  </button>
                  <button
                    type="button"
                    disabled={busy !== null || !terpasang}
                    onClick={() =>
                      void jalankan(`Uninstall ${app.name}`, () =>
                        window.scoopApi.uninstall(app.scoopId),
                      )
                    }
                  >
                    Uninstall
                  </button>
                  {terpasang && <span className="lencana hijau">Terpasang</span>}
                </div>
              </article>
            )
          })}
        </div>
      </section>

      <section>
        <h2>Aplikasi terpasang</h2>
        <div className="daftar">
          {installed.length === 0 && <p>Belum ada aplikasi terpasang.</p>}
          {installed.map((app) => (
            <div className="baris" key={app.name}>
              <strong>{app.name}</strong>
              <span>{app.version}</span>
              <span className="sumber">{app.source}</span>
            </div>
          ))}
        </div>
      </section>

      <footer>
        Aplikasi dipasang di <code>~\scoop</code> dan dapat dipanggil lewat
        shims di <code>~\scoop\shims</code>. Panduan lengkap menyusul.
      </footer>
    </div>
  )
}
