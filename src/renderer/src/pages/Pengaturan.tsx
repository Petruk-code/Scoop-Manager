import { useState } from "react"
import type { ScoopBucket, ScoopStatus, Tema } from "../../../shared/types"
import type { Jalankan } from "../types"

interface Props {
  status: ScoopStatus
  buckets: ScoopBucket[]
  busy: string | null
  jalankan: Jalankan
  tema: Tema
  gantiTema: (tema: Tema) => Promise<void>
}

const BUCKET_SAYA = {
  nama: "scoop-manager",
  sumber: "https://github.com/Petruk-code/Scoop-bucket",
}

const BAWAAN = new Set(["main", "extras", "versions", "nerd-fonts"])

const PILIHAN_TEMA: { id: Tema; label: string }[] = [
  { id: "sistem", label: "Sistem" },
  { id: "terang", label: "Terang" },
  { id: "gelap", label: "Gelap" },
]

function namaValid(nama: string): boolean {
  return /^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(nama) && !nama.includes("..")
}

function sumberValid(sumber: string): boolean {
  try {
    return new URL(sumber).protocol === "https:"
  } catch {
    return false
  }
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

export default function Pengaturan({
  status,
  buckets,
  busy,
  jalankan,
  tema,
  gantiTema,
}: Props) {
  const [nama, setNama] = useState("")
  const [sumber, setSumber] = useState("")
  const [hapusTarget, setHapusTarget] = useState<string | null>(null)

  const formValid = namaValid(nama) && sumberValid(sumber)
  const terkunci = busy !== null || !status.available

  async function tambahBucket() {
    const berhasil = await jalankan(
      `Tambah bucket ${nama}`,
      () => window.scoopApi.addBucket(nama, sumber),
      `Bucket ${nama} berhasil ditambahkan.`,
    )
    if (berhasil) {
      setNama("")
      setSumber("")
    }
  }

  async function hapusBucket(target: string) {
    const berhasil = await jalankan(
      `Hapus bucket ${target}`,
      () => window.scoopApi.removeBucket(target),
      `Bucket ${target} berhasil dihapus.`,
    )
    if (berhasil) setHapusTarget(null)
  }

  return (
    <div className="halaman">
      <header className="judul-halaman">
        <div>
          <p className="eyebrow">Pengaturan</p>
          <h1>Bucket</h1>
          <p className="deskripsi">
            Tambahkan atau hapus sumber manifest. Perubahan berlaku untuk akun
            Anda sendiri.
          </p>
        </div>
        <button
          type="button"
          disabled={terkunci}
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

      <section className="panel">
        <h2>Tampilan</h2>
        <p className="catatan-panel">
          Pilih tema antarmuka. Preferensi disimpan di profil pengguna Anda.
        </p>
        <div className="aksi">
          {PILIHAN_TEMA.map((pilihan) => (
            <button
              key={pilihan.id}
              type="button"
              className={tema === pilihan.id ? "tombol-primer" : ""}
              disabled={busy !== null}
              onClick={() => void gantiTema(pilihan.id)}
            >
              {pilihan.label}
            </button>
          ))}
        </div>
      </section>

      <section className="panel">
        <h2>Tambah bucket baru</h2>
        <p className="catatan-panel">
          Nama hanya boleh huruf, angka, titik, garis bawah, atau tanda hubung.
          Sumber harus berupa URL <code>https</code> yang valid.
        </p>
        <div className="form-bucket">
          <label>
            <span>Nama bucket</span>
            <input
              type="text"
              value={nama}
              placeholder="contoh: scoop-manager"
              disabled={terkunci}
              onChange={(event) => setNama(event.target.value.trim())}
            />
          </label>
          <label>
            <span>URL repository</span>
            <input
              type="url"
              value={sumber}
              placeholder="https://github.com/user/repo"
              disabled={terkunci}
              onChange={(event) => setSumber(event.target.value.trim())}
            />
          </label>
          <div className="aksi">
            <button
              type="button"
              className="tombol-primer"
              disabled={terkunci || !formValid}
              onClick={() => void tambahBucket()}
            >
              Tambah
            </button>
            <button
              type="button"
              disabled={terkunci}
              onClick={() => {
                setNama(BUCKET_SAYA.nama)
                setSumber(BUCKET_SAYA.sumber)
              }}
            >
              Isi bucket Scoop Manager
            </button>
          </div>
        </div>
        {nama.length > 0 && !namaValid(nama) && (
          <p className="petunjuk">Nama bucket tidak valid.</p>
        )}
        {sumber.length > 0 && !sumberValid(sumber) && (
          <p className="petunjuk">URL harus diawali https://.</p>
        )}
      </section>

      <section className="panel">
        <div className="judul-bagian">
          <h2>Bucket terdaftar</h2>
          <span>{buckets.length} bucket</span>
        </div>
        <div className="daftar-bucket">
          {buckets.length === 0 && (
            <div className="kosong">Belum ada bucket yang terdaftar.</div>
          )}
          {buckets.map((bucket) => (
            <div className="baris-bucket" key={bucket.name}>
              <div className="info-bucket">
                <strong>{bucket.name}</strong>
                {BAWAAN.has(bucket.name) && (
                  <span className="lencana biru">Bawaan</span>
                )}
                <code>{bucket.source}</code>
                <small>
                  {bucket.manifests ?? 0} manifest · diperbarui{" "}
                  {formatTanggal(bucket.updated)}
                </small>
              </div>
              {hapusTarget === bucket.name ? (
                <div className="aksi">
                  <button
                    type="button"
                    className="tombol-bahaya"
                    disabled={terkunci}
                    onClick={() => void hapusBucket(bucket.name)}
                  >
                    Ya, hapus
                  </button>
                  <button type="button" onClick={() => setHapusTarget(null)}>
                    Batal
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="tombol-bahaya"
                  disabled={terkunci || BAWAAN.has(bucket.name)}
                  onClick={() => setHapusTarget(bucket.name)}
                >
                  Hapus
                </button>
              )}
            </div>
          ))}
        </div>
        <p className="catatan-panel">
          Menghapus bucket tidak menghapus aplikasi yang sudah terpasang. Hanya
          daftar manifest yang dihapus dari Scoop.
        </p>
      </section>
    </div>
  )
}
