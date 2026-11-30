# Scoop Manager

Aplikasi desktop Windows untuk mengelola aplikasi memakai **Scoop** sebagai
satu-satunya package manager. Tidak memakai winget atau Chocolatey, dan tidak
membutuhkan hak admin.

## Status

**Phase 5** - antarmuka sudah punya enam halaman: Dashboard, Katalog App,
Terpasang, Update, Pengaturan bucket, dan Panduan Shims & PATH. Dashboard hanya
berisi ringkasan; daftar aplikasi dipisah ke halaman Katalog dan Terpasang.
Adapter Scoop mendukung install/uninstall aplikasi, tambah/hapus bucket, daftar
terpasang lewat `scoop export`, serta update bucket dan semua aplikasi. Build
portabel Windows, preferensi tema, dan ikon kustom sudah tersedia.

Gaya warna dan tata letak sidebar terinspirasi dari antarmuka Sparkle, tetapi
kode antarmuka Scoop Manager ditulis ulang dan proyek ini tetap berlisensi MIT.

Katalog mencakup aplikasi dari bucket resmi (`main`, `extras`, `versions`,
`nerd-fonts`) dan bucket pribadi `scoop-manager`. Aplikasi yang sudah tersedia
di bucket resmi tidak diduplikat sebagai manifest baru.

## Prasyarat

- Windows 10/11
- Node.js 20 atau lebih baru
- pnpm
- Scoop (untuk pemakaian normal; tidak dibutuhkan untuk build)

## Menjalankan

```powershell
pnpm install
pnpm dev
```

Build renderer + main + preload:

```powershell
pnpm build
```

Buat paket portabel Windows (zip, tanpa installer/admin):

```powershell
pnpm dist
```

Hasilnya ada di `dist/scoop-manager-<versi>-win-x64.zip`. Arsip ini bisa
dipakai langsung atau dipublish sebagai manifest di bucket Scoop.

Ikon ada di `build/icon.ico` (16-256 px) dan `build/icon.png`. Sumber
pembuatnya ada di `build/make-icon.py`; untuk membuat ulang:

```powershell
uv run --with pillow python build/make-icon.py
```

Cek tipe:

```powershell
pnpm typecheck
```

## Fitur

1. Dashboard: ringkasan status Scoop, jumlah aplikasi, bucket, dan pintasan
2. Katalog App: pencarian, filter kategori, pengelompokan per kategori, dan
   perintah `scoop install <id>` yang bisa disalin
3. Terpasang: daftar dari `scoop export` dan uninstall per aplikasi
4. Update: `scoop update` dan `scoop update *`
5. Pengaturan bucket: lihat, tambah (https), dan hapus bucket
6. Panduan Shims & PATH dengan perintah yang bisa disalin
7. Tema terang/gelap/mengikuti sistem, disimpan di `%APPDATA%\scoop-manager\settings.json`

## Rencana phase berikutnya

1. Penandatanganan kode untuk rilis publik

## Bucket

Manifest aplikasi ada di repo terpisah:

```text
https://github.com/Petruk-code/Scoop-bucket
```

Tambahkan dengan:

```powershell
scoop bucket add scoop-manager https://github.com/Petruk-code/Scoop-bucket
```

Aplikasi dari bucket tersebut (`filebrowser`, `draw.io`, `modorganizer2`,
`sparkle-custom`, dan `scoop-manager` sendiri) sudah masuk katalog. Jika bucket
belum aktif, kartunya akan menampilkan penanda **Bucket belum aktif** dan tombol
**Tambah bucket** yang membuka halaman Pengaturan.

## Batasan

- Scoop bersifat **per-user** (`~\scoop`), bukan sistem-wide.
- Aplikasi ini tidak ditujukan untuk mesin multi-user.
- Tidak ada auto-elevate. Jika suatu aplikasi butuh admin, akan ditampilkan
  peringatan.
- Bootstrap Scoop hanya dilakukan atas perintah eksplisit pengguna.

## Arsitektur

Antarmuka adapter sudah disiapkan di `src/shared/types.ts`:

```ts
interface PackageManager {
  id: "scoop"
  isAvailable(): Promise<boolean>
  install(appId: string): Promise<CommandResult>
  uninstall(appId: string): Promise<CommandResult>
  list(): Promise<string[]>
  listBuckets(): Promise<ScoopBucket[]>
  addBucket(name: string, source: string): Promise<CommandResult>
  removeBucket(name: string): Promise<CommandResult>
  updateAll(): Promise<CommandResult>
}
```

Deteksi aplikasi terpasang akan memakai `scoop export` (JSON), bukan
memparse tabel `scoop list`.

## Lisensi

MIT. Lihat file `LICENSE`.
