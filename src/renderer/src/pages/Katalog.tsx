import { useEffect, useMemo, useRef, useState } from "react"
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

export default function Katalog({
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
  const [tersalin, setTersalin] = useState<string | null>(null)
  const timer = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current)
    }
  }, [])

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
        [app.name, app.scoopId, app.info, app.bucket, app.category].some(
          (nilai) => nilai.toLowerCase().includes(kata),
        )
      return cocokKategori && cocokKata
    })
  }, [catalog, cari, kategori])

  const dikelompokkan = useMemo(() => {
    return katalogTerfilter.reduce<Record<string, CatalogApp[]>>((grup, app) => {
      if (!grup[app.category]) grup[app.category] = []
      grup[app.category].push(app)
      return grup
    }, {})
  }, [katalogTerfilter])

  const sudahTerpasang = (scoopId: string): boolean => {
    const nama = namaDariId(scoopId).toLowerCase()
    return installed.some((app) => app.name.toLowerCase() === nama)
  }

  const bucketAktif = (nama: string): boolean =>
    buckets.some((bucket) => bucket.name.toLowerCase() === nama.toLowerCase())

  async function salinPerintah(scoopId: string) {
    await window.scoopApi.copyText(`scoop install ${scoopId}`)
    setTersalin(scoopId)
    if (timer.current !== null) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setTersalin(null), 1600)
  }

  return (
    <div className="halaman">
      <header className="judul-halaman">
        <div>
          <p className="eyebrow">Katalog</p>
          <h1>Katalog App</h1>
          <p className="deskripsi">
            Aplikasi dikelompokkan per kategori. Semua instalasi tetap lewat
            Scoop, tanpa hak admin.
          </p>
        </div>
        <span className="hitung">
          {katalogTerfilter.length} dari {catalog.length} aplikasi
        </span>
      </header>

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

      {katalogTerfilter.length === 0 ? (
        <div className="kosong">Tidak ada aplikasi yang cocok.</div>
      ) : (
        <div className="grup-kategori">
          {Object.entries(dikelompokkan).map(([namaKategori, apps]) => (
            <section className="bagian" key={namaKategori}>
              <div className="judul-bagian">
                <h2>{namaKategori}</h2>
                <span>{apps.length} aplikasi</span>
              </div>
              <div className="grid">
                {apps.map((app) => {
                  const terpasang = sudahTerpasang(app.scoopId)
                  const aktif = bucketAktif(app.bucket)
                  return (
                    <article className="kartu-app" key={app.scoopId}>
                      <div className="kartu-atas">
                        <span className="ikon">{app.name.slice(0, 1)}</span>
                        <div>
                          <h3>{app.name}</h3>
                          <p className="meta">{app.bucket}</p>
                        </div>
                        {terpasang && (
                          <span className="lencana hijau">Terpasang</span>
                        )}
                        {!aktif && (
                          <span className="lencana kuning">Bucket belum aktif</span>
                        )}
                      </div>
                      <p className="info">{app.info}</p>
                      <div className="baris-perintah">
                        <code>scoop install {app.scoopId}</code>
                        <button
                          type="button"
                          className="tombol-kecil"
                          onClick={() => void salinPerintah(app.scoopId)}
                        >
                          {tersalin === app.scoopId ? "Tersalin" : "Salin"}
                        </button>
                      </div>
                      <div className="aksi">
                        <a href={app.website} target="_blank" rel="noreferrer">
                          Situs
                        </a>
                        {!aktif && (
                          <button type="button" onClick={onBukaPengaturan}>
                            Tambah bucket
                          </button>
                        )}
                        <button
                          type="button"
                          className="tombol-primer"
                          disabled={busy !== null || !status.available || !aktif}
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
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
