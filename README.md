# Komputer Ceria

Media belajar komputer bergaya arcade untuk anak-anak. Aplikasi berjalan sepenuhnya di browser; tidak memakai akun, server aplikasi, maupun penyimpanan daring.

## Jalankan lokal

```bash
npm install
npm run dev
```

Pemeriksaan sebelum dipakai:

```bash
npm run typecheck
npm run build
npm run preview
```

## Alur dan fitur

1. Guru memilih nama tim dan memasukkan nama anak yang memakai laptop tersebut.
2. Anak mengerjakan lima misi: kenalan laptop, jagoan mouse, pemburu huruf, kartu ucapan, dan duel berhitung.
3. Giliran berganti setelah misi selesai. Panel guru menyediakan pindah giliran, lewati/ulang misi, reset, dan layar penuh.
4. Kartu ucapan bisa dicetak dari browser atau diunduh sebagai PNG.

Progres disimpan hanya di `localStorage` browser perangkat tersebut. Gunakan tombol **Reset semua progres** sebelum kelompok berikutnya bila laptop dipakai bersama. Kartu cetak memakai layout khusus; pilih ukuran kertas A4/Letter dan skala 100% di dialog cetak.

## Catatan penggunaan

- Misi keyboard memerlukan keyboard fisik; jika perangkat menggunakan Chromebook/keyboard layout berbeda, tombol Spasi, Enter, Backspace tetap didukung.
- Suara bisa dimatikan dari bar atas. Animasi menghormati preferensi `prefers-reduced-motion`.
- Jangan simpan data identitas sensitif; nama hanya digunakan untuk giliran dan kartu.
