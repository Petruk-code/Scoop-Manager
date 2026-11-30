import type { CommandResult } from "../../shared/types"

export type Halaman =
  | "dashboard"
  | "katalog"
  | "terpasang"
  | "update"
  | "pengaturan"
  | "panduan"

export type JenisPesan = "sukses" | "gagal" | "info"

export interface Notifikasi {
  teks: string
  jenis: JenisPesan
}

export type Jalankan = (
  label: string,
  aksi: () => Promise<CommandResult>,
  sukses?: string,
) => Promise<boolean>
