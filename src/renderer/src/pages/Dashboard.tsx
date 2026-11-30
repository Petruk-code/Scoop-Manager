import type {
  CatalogApp,
  InstalledApp,
  ScoopBucket,
  ScoopStatus,
} from "../../../shared/types"
import type { Halaman } from "../types"

interface Props {
  status: ScoopStatus
  catalog: CatalogApp[]
  installed: InstalledApp[]
  buckets: ScoopBucket[]
  onNavigasi: (halaman: Halaman) => void
}

const PINTASAN: {
  id: Halaman
  label: string
  simbol: string
  deskripsi: string
}[] = [
  {
    id: "katalog",
    label: "Katalog App",
    simbol: "▤",
    deskripsi: "Cari aplikasi, lihat kategori, dan pasang lewat Scoop.",
  },
  {
    id: "terpasang",
    label: "Terpasang",
    simbol: "◈",
    deskripsi: "Lihat aplikasi yang sudah ada dan hapus yang tidak dipakai.",
  },
  {
    id: "update",
    label: "Update",
    simbol: "↻",
    deskripsi: "Perbarui bucket Scoop dan semua aplikasi sekaligus.",
  },
  {
    id: "pengaturan",
    label: "Pengaturan",
    simbol: "⚙",
    deskripsi: "Kelola bucket, tema, dan preferensi aplikasi.",
  },
]

export default function Dashboard({
  status,
  catalog,
  installed,
  buckets,
  onNavigasi,
}: Props) {
  return (
    <div className="halaman">
      <header className="judul-halaman">
        <div>
          <p className="eyebrow">Ringkasan</p>
          <h1>Dashboard</h1>
          <p className="deskripsi">
            Ringkasan kondisi Scoop. Daftar aplikasi dipisah ke menu tersendiri
            supaya halaman ini tetap ringan.
          </p>
        </div>
      </header>

      {!status.available && (
        <div className="peringatan">
          Scoop belum terpasang atau tidak ditemukan di{" "}
          <code>~\scoop\shims\scoop.ps1</code>. Pasang Scoop lewat PowerShell,
          lalu muat ulang aplikasi ini.
        </div>
      )}

      <div className="statistik">
        <article className="kartu-stat">
          <span>Aplikasi terpasang</span>
          <strong>{installed.length}</strong>
          <small>Dari hasil <code>scoop export</code></small>
        </article>
        <article className="kartu-stat">
          <span>Aplikasi di katalog</span>
          <strong>{catalog.length}</strong>
          <small>Dikelompokkan per kategori</small>
        </article>
        <article className="kartu-stat">
          <span>Bucket aktif</span>
          <strong>{buckets.length}</strong>
          <small>Sumber manifest yang terdaftar</small>
        </article>
        <article className="kartu-stat">
          <span>Versi Scoop</span>
          <strong>{status.available ? `v${status.version}` : "—"}</strong>
          <small>{status.available ? "Siap digunakan" : "Tidak ditemukan"}</small>
        </article>
      </div>

      <section className="bagian">
        <div className="judul-bagian">
          <h2>Pintasan</h2>
          <span>Buka menu lain</span>
        </div>
        <div className="grid-pintasan">
          {PINTASAN.map((item) => (
            <button
              key={item.id}
              type="button"
              className="kartu-pintasan"
              onClick={() => onNavigasi(item.id)}
            >
              <span className="ikon-pintasan" aria-hidden="true">
                {item.simbol}
              </span>
              <strong>{item.label}</strong>
              <small>{item.deskripsi}</small>
              <span className="panah" aria-hidden="true">
                →
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="bagian">
        <div className="panel panel-ringkas">
          <h2>Catatan</h2>
          <p>
            Scoop Manager hanya memakai Scoop. Tidak ada winget, tidak ada
            Chocolatey, dan tidak ada auto-elevate. Semua perubahan terjadi di
            akun Windows Anda sendiri.
          </p>
        </div>
      </section>
    </div>
  )
}
