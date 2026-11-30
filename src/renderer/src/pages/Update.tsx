import type { ScoopBucket, ScoopStatus } from "../../../shared/types"
import type { Jalankan } from "../types"

interface Props {
  status: ScoopStatus
  buckets: ScoopBucket[]
  busy: string | null
  jalankan: Jalankan
}

export default function Update({ status, buckets, busy, jalankan }: Props) {
  const terkunci = busy !== null || !status.available

  return (
    <div className="halaman">
      <header className="judul-halaman">
        <div>
          <p className="eyebrow">Pembaruan</p>
          <h1>Update</h1>
          <p className="deskripsi">
            Perbarui indeks manifest Scoop dan aplikasi yang terpasang. Semua
            perintah berjalan di akun Anda sendiri.
          </p>
        </div>
        <span className="hitung">{buckets.length} bucket aktif</span>
      </header>

      {!status.available && (
        <div className="peringatan">
          Scoop tidak ditemukan. Pasang Scoop lebih dulu, lalu muat ulang
          aplikasi ini.
        </div>
      )}

      <div className="grid-pintasan">
        <button
          type="button"
          className="kartu-pintasan"
          disabled={terkunci}
          onClick={() =>
            void jalankan(
              "Update bucket",
              () => window.scoopApi.update(),
              "Bucket berhasil diperbarui.",
            )
          }
        >
          <span className="ikon-pintasan" aria-hidden="true">
            ↻
          </span>
          <strong>Update bucket</strong>
          <small>
            Menjalankan <code>scoop update</code> untuk menyegarkan manifest.
          </small>
          <span className="panah" aria-hidden="true">
            →
          </span>
        </button>
        <button
          type="button"
          className="kartu-pintasan"
          disabled={terkunci}
          onClick={() =>
            void jalankan(
              "Update semua aplikasi",
              () => window.scoopApi.updateAll(),
              "Semua aplikasi berhasil diperbarui.",
            )
          }
        >
          <span className="ikon-pintasan" aria-hidden="true">
            ⇪
          </span>
          <strong>Update semua aplikasi</strong>
          <small>
            Menjalankan <code>scoop update *</code>. Bucket juga ikut tersegarkan.
          </small>
          <span className="panah" aria-hidden="true">
            →
          </span>
        </button>
      </div>

      <section className="bagian">
        <div className="panel">
          <h2>Catatan</h2>
          <p>
            <code>scoop update *</code> juga memperbarui bucket sebagai efek
            samping. Aplikasi yang tidak memiliki pembaruan akan tetap apa
            adanya. Tidak ada proses yang meminta hak admin.
          </p>
        </div>
      </section>
    </div>
  )
}
