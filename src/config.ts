// ============================================================================
// KONFIGURASI STATIS — ubah di sini untuk menyesuaikan acara.
// (STATIC CONFIG — edit here to customize the event. No logic changes needed.)
// ============================================================================

// ---------------------------------------------------------------------------
// NAMA-NAMA TIM
// Tambah, hapus, atau ganti nama tim bebas. Setiap nama menjadi satu tombol
// pada layar "Pilih nama tim".
// ---------------------------------------------------------------------------
export const TEAMS = [
  'Harimau',
  'Elang',
  'Panda',
  'Kelinci',
  'Kancil',
  'Lumba-lumba',
  'Kupu-kupu',
  // Tambah tim baru di sini, contoh:
  // 'Gajah',
  // 'Burung Hantu',
] as const

// ---------------------------------------------------------------------------
// JUMLAH NAMA ANAK (kolom) DI SETIAP LAPTOP
// Ubah angka ini untuk menambah/mengurangi berapa anak yang bisa mendaftar
// di satu laptop. Default 5.
// ---------------------------------------------------------------------------
export const PLAYER_SLOTS = 5
