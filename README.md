# Scoop Manager

Aplikasi desktop Windows untuk mengelola aplikasi memakai **Scoop** sebagai
satu-satunya package manager. Tidak memakai winget atau Chocolatey, dan tidak
membutuhkan hak admin.

## Status

**Phase 1** — adapter Scoop sudah berfungsi: status Scoop, katalog aplikasi,
install/uninstall, daftar terpasang (lewat `scoop export`), serta update bucket
dan semua aplikasi. Antarmuka masih sederhana dan akan dipoles di phase berikutnya.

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

Cek tipe:

```powershell
pnpm typecheck
```

## Fitur

1. Dashboard status Scoop
2. Katalog aplikasi + install/uninstall
3. Daftar aplikasi terpasang (dari `scoop export`)
4. Update (`scoop update` dan `scoop update *`)

## Rencana phase berikutnya

1. Pengaturan bucket dan tema
2. Halaman Panduan Shims & PATH lengkap
3. Polishing antarmuka

## Bucket

Manifest aplikasi ada di repo terpisah:

```text
https://github.com/Petruk-code/Scoop-bucket
```

Tambahkan dengan:

```powershell
scoop bucket add scoop-manager https://github.com/Petruk-code/Scoop-bucket
```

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
  updateAll(): Promise<CommandResult>
}
```

Deteksi aplikasi terpasang akan memakai `scoop export` (JSON), bukan
memparse tabel `scoop list`.

## Lisensi

MIT. Lihat file `LICENSE`.
