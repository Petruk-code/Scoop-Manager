import { useEffect, useState } from "react"

export default function App() {
  const [version, setVersion] = useState("memuat...")

  useEffect(() => {
    window.scoopApi
      .getAppVersion()
      .then(setVersion)
      .catch(() => setVersion("tidak tersedia"))
  }, [])

  return (
    <main className="halaman">
      <div className="kartu">
        <h1>Scoop Manager</h1>
        <p className="subjudul">
          Pengelola aplikasi Windows berbasis Scoop, tanpa hak admin.
        </p>
        <p className="versi">Versi: {version}</p>
        <p className="catatan">
          Phase 0 — kerangka dasar. Fitur katalog, install, dan update
          disiapkan pada phase berikutnya.
        </p>
      </div>
    </main>
  )
}
