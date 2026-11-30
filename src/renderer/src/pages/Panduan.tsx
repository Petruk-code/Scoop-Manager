import { useEffect, useRef, useState } from "react"

const CEK_SHIMS = String.raw`Get-ChildItem "$HOME\scoop\shims" | Select-Object -First 10 Name`
const CEK_PATH = String.raw`$env:PATH -split ';' | Where-Object { $_ -like '*scoop*' }`
const TAMBAH_PATH = String.raw`$shims = Join-Path $HOME 'scoop\shims'
$path = [Environment]::GetEnvironmentVariable('Path', 'User')
if ($path -notlike "*$shims*") {
  [Environment]::SetEnvironmentVariable('Path', "$path;$shims", 'User')
}`
const CEK_PERINTAH = String.raw`Get-Command git | Select-Object Name, Source
scoop which git`
const RESET = String.raw`scoop reset *`
const SHIM = String.raw`scoop shim add namaalias "C:\Program Files\App\app.exe"
scoop shim list
scoop shim rm namaalias`

interface BlokKodeProps {
  id: string
  kode: string
  tersalin: string | null
  onSalin: (id: string, kode: string) => void
}

function BlokKode({ id, kode, tersalin, onSalin }: BlokKodeProps) {
  return (
    <div className="blok-kode">
      <pre>
        <code>{kode}</code>
      </pre>
      <button type="button" onClick={() => onSalin(id, kode)}>
        {tersalin === id ? "Tersalin" : "Salin"}
      </button>
    </div>
  )
}

export default function Panduan() {
  const [tersalin, setTersalin] = useState<string | null>(null)
  const timer = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current)
    }
  }, [])

  async function salin(id: string, kode: string) {
    await window.scoopApi.copyText(kode)
    setTersalin(id)
    if (timer.current !== null) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setTersalin(null), 1600)
  }

  return (
    <div className="halaman">
      <header className="judul-halaman">
        <div>
          <p className="eyebrow">Bantuan</p>
          <h1>Shims &amp; PATH</h1>
          <p className="deskripsi">
            Memahami cara Scoop membuat aplikasi bisa dipanggil dari terminal
            mana pun tanpa hak admin.
          </p>
        </div>
      </header>

      <section className="panel">
        <h2>1. Apa itu shims?</h2>
        <p>
          Setiap aplikasi yang dipasang Scoop berada di{" "}
          <code>~\scoop\apps\&lt;nama&gt;\current</code>. Scoop membuat berkas
          pengalih kecil di <code>~\scoop\shims</code> supaya aplikasi itu bisa
          dipanggil hanya dengan namanya, misalnya <code>git</code>.
        </p>
        <p>
          Shims berbeda dengan pintasan. Shims hanya meneruskan perintah ke
          executable asli, sehingga tidak memakai hak admin dan tidak
          menuliskan apa pun ke direktori sistem.
        </p>
        <BlokKode id="shims" kode={CEK_SHIMS} tersalin={tersalin} onSalin={salin} />
      </section>

      <section className="panel">
        <h2>2. Memastikan perintah dikenali</h2>
        <p>
          Buka PowerShell baru, lalu cek dari mana perintah dijalankan. Baris
          <code> Source </code> harus menunjuk ke dalam <code>~\scoop\shims</code>.
        </p>
        <BlokKode
          id="perintah"
          kode={CEK_PERINTAH}
          tersalin={tersalin}
          onSalin={salin}
        />
      </section>

      <section className="panel">
        <h2>3. Memeriksa PATH</h2>
        <p>
          Agar shims ditemukan, <code>~\scoop\shims</code> harus ada di PATH
          pengguna. Jalankan ini di PowerShell:
        </p>
        <BlokKode id="path" kode={CEK_PATH} tersalin={tersalin} onSalin={salin} />
        <p>
          Jika tidak ada, tambahkan PATH tingkat pengguna berikut. Ini tidak
          membutuhkan hak admin. Setelah itu tutup dan buka kembali terminal,
          lalu muat ulang Scoop Manager.
        </p>
        <BlokKode
          id="tambah-path"
          kode={TAMBAH_PATH}
          tersalin={tersalin}
          onSalin={salin}
        />
      </section>

      <section className="panel">
        <h2>4. Membuat shim sendiri</h2>
        <p>
          Untuk executable portable yang tidak dipasang lewat manifest, Anda
          bisa membuat shim manual. Ganti nama dan path sesuai kebutuhan.
        </p>
        <BlokKode id="shim" kode={SHIM} tersalin={tersalin} onSalin={salin} />
      </section>

      <section className="panel">
        <h2>5. Mengatasi aplikasi yang tidak muncul</h2>
        <p>
          Jika shims sudah ada tetapi perintah masih tidak dikenali, segarkan
          semua shim. Perintah ini aman dan hanya menyentuh instalasi Scoop
          Anda sendiri.
        </p>
        <BlokKode
          id="reset"
          kode={RESET}
          tersalin={tersalin}
          onSalin={salin}
        />
        <div className="catatan-akhir">
          <strong>Catatan.</strong> Scoop Manager tidak memakai winget atau
          Chocolatey, tidak melakukan auto-elevate, dan tidak akan menyentuh
          PATH sistem. Semua perubahan hanya terjadi di akun Windows Anda.
        </div>
      </section>
    </div>
  )
}
