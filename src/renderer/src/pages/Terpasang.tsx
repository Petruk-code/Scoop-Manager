import { useMemo, useState } from "react"
import type {
  CatalogApp,
  InstalledApp,
  ScoopStatus,
} from "../../../shared/types"
import type { Jalankan } from "../types"

interface Props {
  status: ScoopStatus
  catalog: CatalogApp[]
  installed: InstalledApp[]
  busy: string | null
  jalankan: Jalankan
  onBukaKatalog: () => void
}

function formatTanggal(nilai?: string): string {
  if (!nilai) return "—"
  const polaEpoch = nilai.match(/\/Date\((-?\d+)\)/)
  if (polaEpoch) {
    return new Date(Number(polaEpoch[1])).toLocaleDateString("id-ID")
  }
  const tanggal = new Date(nilai)
  if (Number.isNaN(tanggal.getTime())) return nilai
  return tanggal.toLocaleDateString("id-ID")
}

export default function Terpasang({
  status,
  catalog,
  installed,
  busy,
  jalankan,
  onBukaKatalog,
}: Props) {
  const [cari, setCari] = useState("")

  const terfilter = useMemo(() => {
    const kata = cari.trim().toLowerCase()
    if (kata.length === 0) return installed
    return installed.filter((app) =>
      [app.name, app.version, app.source].some((nilai) =>
        nilai.toLowerCase().includes(kata),
      ),
    )
  }, [installed, cari])

  function idUntuk(app: InstalledApp): string {
    const nama = app.name.toLowerCase()
    const sumber = app.source.toLowerCase()
    const cocok = catalog.find((item) => {
      const namaId = item.scoopId.split("/").pop()?.toLowerCase()
      return (
        namaId === nama &&
        (item.bucket.toLowerCase() === sumber || sumber === "main")
      )
    })
    return cocok?.scoopId ?? app.name
  }

  return (
    <div className="halaman">
      <header className="judul-halaman">
        <div>
          <p className="eyebrow">Terpasang</p>
          <h1>Aplikasi Terpasang</h1>
          <p className="deskripsi">
            Daftar ini dibaca dari <code>scoop export</code>, bukan dari tabel{" "}
            <code>scoop list</code>.
          </p>
        </div>
        <span className="hitung">{installed.length} aplikasi</span>
      </header>

      <div className="kontrol">
        <label className="kolom-cari">
          <span>Cari yang terpasang</span>
          <input
            type="search"
            value={cari}
            placeholder="Nama, versi, atau bucket"
            onChange={(event) => setCari(event.target.value)}
          />
        </label>
        <button type="button" onClick={onBukaKatalog}>
          Buka katalog
        </button>
      </div>

      <section className="bagian">
        <div className="judul-bagian">
          <h2>Daftar aplikasi</h2>
          <span>{terfilter.length} ditampilkan</span>
        </div>
        {terfilter.length === 0 ? (
          <div className="kosong">Belum ada aplikasi yang cocok.</div>
        ) : (
          <div className="daftar daftar-terpasang">
            {terfilter.map((app) => (
              <div className="baris baris-terpasang" key={app.name}>
                <div className="info-app">
                  <strong>{app.name}</strong>
                  <small>
                    {app.source} · diperbarui {formatTanggal(app.updated)}
                  </small>
                </div>
                <span className="versi-app">{app.version}</span>
                <button
                  type="button"
                  className="tombol-bahaya"
                  disabled={busy !== null || !status.available}
                  onClick={() =>
                    void jalankan(
                      `Uninstall ${app.name}`,
                      () => window.scoopApi.uninstall(idUntuk(app)),
                      `${app.name} berhasil dihapus.`,
                    )
                  }
                >
                  Uninstall
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
