import { useMemo, useState } from "react"
import type {
  CatalogApp,
  InstalledApp,
  ScoopBucket,
  ScoopStatus,
} from "../../../shared/types"
import type { Jalankan } from "../types"

interface Props {
  status: ScoopStatus
  catalog: CatalogApp[]
  installed: InstalledApp[]
  buckets: ScoopBucket[]
  busy: string | null
  jalankan: Jalankan
  onBukaPengaturan: () => void
}

function namaDariId(scoopId: string): string {
  return scoopId.split("/").pop() ?? scoopId
}

export default function Dashboard({
  status,
  catalog,
  installed,
  buckets,
  busy,
  jalankan,
  onBukaPengaturan,
}: Props) {
  const [cari, setCari] = useState("")
  const [kategori, setKategori] = useState("Semua")

  const daftarKategori = useMemo(
    () => ["Semua", ...Array.from(new Set(catalog.map((app) => app.category)))],
    [catalog],
  )

  const katalogTerfilter = useMemo(() => {
    const kata = cari.trim().toLowerCase()
    return catalog.filter((app) => {
      const cocokKategori = kategori === "Semua" || app.category === kategori
      const cocokKata =
        kata.length === 0 ||
        [app.name, app.scoopId, app.info, app.bucket].some((nilai) =>
          nilai.toLowerCase().includes(kata),
        )
      return cocokKategori && cocokKata
    })
  }, [catalog, cari, kategori])

  const terpasangTerfilter = useMemo(() => {
    const kata = cari.trim().toLowerCase()
    if (kata.length === 0) return installed
    return installed.filter((app) =>
      [app.name, app.version, app.source].some((nilai) =>
        nilai.toLowerCase().includes(kata),
      ),
    )
  }, [installed, cari])

  const sudahTerpasang = (scoopId: string): boolean => {
    const nama = namaDariId(scoopId).toLowerCase()
    return installed.some((app) => app.name.toLowerCase() === nama)
  }

  return (
    <div className="halaman">
      <header className="judul-halaman">
        <div>
          <p className="eyebrow">Ringkasan</p>
          <h1>Dashboard</h1>
          <p className="deskripsi">
            Kelola aplikasi Scoop dari satu tempat. Semua proses berjalan tanpa
            hak admin.
          </p>
        </div>
        <button
          type="button"
          className="tombol-primer"
          disabled={busy !== null || !status.available}
          onClick={() =>
            void jalankan(
              "Update bucket",
              () => window.scoopApi.update(),
              "Bucket berhasil diperbarui.",
            )
          }
        >
          Update bucket
        </button>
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
          <small>dari {buckets.length} bucket aktif</small>
        </article>
        <article className="kartu-stat">
          <span>Versi Scoop</span>
          <strong>{status.available ? `v${status.version}` : "—"}</strong>
          <small>{status.available ? "Siap digunakan" : "Tidak ditemukan"}</small>
        </article>
        <article className="kartu-stat">
          <span>Aplikasi di katalog</span>
          <strong>{catalog.length}</strong>
          <small>Daftar awal yang terverifikasi</small>
        </article>
      </div>

      <div className="kontrol">
        <label className="kolom-cari">
          <span>Cari aplikasi</span>
          <input
            type="search"
            value={cari}
            placeholder="Nama, ID, bucket, atau kategori"
            onChange={(event) => setCari(event.target.value)}
          />
        </label>
        <label className="kolom-pilih">
          <span>Kategori</span>
          <select
            value={kategori}
            onChange={(event) => setKategori(event.target.value)}
          >
            {daftarKategori.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
      </div>

      <section className="bagian">
        <div className="judul-bagian">
          <h2>Katalog aplikasi</h2>
          <span>{katalogTerfilter.length} aplikasi</span>
        </div>
        {katalogTerfilter.length === 0 ? (
          <div className="kosong">Tidak ada aplikasi yang cocok.</div>
        ) : (
          <div className="grid">
            {katalogTerfilter.map((app) => {
              const terpasang = sudahTerpasang(app.scoopId)
              const bucketAktif = buckets.some(
                (bucket) => bucket.name.toLowerCase() === app.bucket.toLowerCase(),
              )
              return (
                <article className="kartu-app" key={app.scoopId}>
                  <div className="kartu-atas">
                    <span className="ikon">{app.name.slice(0, 1)}</span>
                    <div>
                      <h3>{app.name}</h3>
                      <p className="meta">
                        {app.category} · {app.bucket}
                      </p>
                    </div>
                    {terpasang && (
                      <span className="lencana hijau">Terpasang</span>
                    )}
                    {!bucketAktif && (
                      <span className="lencana kuning">Bucket belum aktif</span>
                    )}
                  </div>
                  <p className="info">{app.info}</p>
                  <p className="id-app">
                    <code>{app.scoopId}</code>
                  </p>
                  <div className="aksi">
                    <a href={app.website} target="_blank" rel="noreferrer">
                      Situs
                    </a>
                    {!bucketAktif && (
                      <button type="button" onClick={onBukaPengaturan}>
                        Tambah bucket
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={
                        busy !== null || !status.available || !bucketAktif
                      }
                      onClick={() =>
                        void jalankan(
                          `Install ${app.name}`,
                          () => window.scoopApi.install(app.scoopId),
                          `${app.name} berhasil dipasang.`,
                        )
                      }
                    >
                      Install
                    </button>
                    <button
                      type="button"
                      className="tombol-bahaya"
                      disabled={busy !== null || !terpasang}
                      onClick={() =>
                        void jalankan(
                          `Uninstall ${app.name}`,
                          () => window.scoopApi.uninstall(app.scoopId),
                          `${app.name} berhasil dihapus.`,
                        )
                      }
                    >
                      Uninstall
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>

      <section className="bagian">
        <div className="judul-bagian">
          <h2>Aplikasi terpasang</h2>
          <span>{terpasangTerfilter.length} aplikasi</span>
        </div>
        <div className="daftar">
          {terpasangTerfilter.length === 0 ? (
            <div className="kosong">Belum ada aplikasi yang cocok.</div>
          ) : (
            terpasangTerfilter.map((app) => (
              <div className="baris" key={app.name}>
                <strong>{app.name}</strong>
                <span className="versi-app">{app.version}</span>
                <span className="sumber">{app.source}</span>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  )
}
