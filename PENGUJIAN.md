# Dokumentasi pengujian SORA

Dokumen ini mencatat apa yang sudah diuji, bagaimana, dan apa yang belum. Tidak ada hasil yang dikarang.

## 1. Database (Supabase asli, proyek `sora-lingkungan`)
Diuji lewat SQL dengan pengguna uji (warga, petugas lapangan, admin), semua dibatalkan atau dihapus setelahnya.
- **Siklus laporan dan hak akses:** 34 pemeriksaan lolos (lompat status ditolak, petugas tidak bisa menyetujui sendiri, warga lain tidak bisa melihat data privat, pembatas laju, duplikat tidak menolak otomatis, kegiatan komunitas, moderasi, log audit).
- **Daftar periksa, penilaian, eskalasi:** lolos (daftar periksa dibuat otomatis per kategori dan wajib lengkap sebelum validasi, hanya pelapor yang bisa menilai, nilai 1 sampai 5, eskalasi tidak ganda dalam sehari).
- **Pemeriksa keamanan Supabase:** tidak ada masalah kritis. Peringatan yang tersisa adalah fungsi server yang sengaja dapat dipanggil dan masing-masing memeriksa peran di dalamnya.

## 2. Antarmuka (Chromium nyata dengan WebGL, Playwright)
`tests/e2e.py`: 52 pemeriksaan lolos, mencakup:
warga (beranda, navigasi ikon, penilaian, alur lapor tiga langkah, saran kategori, alamat otomatis dari pin, nomor pelacakan, antrean offline lalu kirim otomatis saat online), Digital City (kanvas WebGL, sektor, penyaring, mode, tampilan 2D cadangan), transparansi, SORA Junior (game 3D jalan, menu jeda), admin (antrean, tinjau, tolak butuh alasan, Smart SORA dengan rekomendasi, laporan ganda, performa, eskalasi, peran pengguna, log audit), petugas (tugas, daftar periksa, tanpa tombol validasi), publik (tanpa login, halaman privat tertutup, tanpa data privat), dan tampilan HP (tidak ada gulir samping).

### Batas pengujian ini (jujur)
- Antarmuka diuji dengan **Supabase tiruan** (`tests/supabase-stub.js`), bukan server asli. Logika database diuji terpisah lewat SQL. Sambungan penuh browser ke Supabase asli, termasuk login Google dan tautan email, **belum diuji**.
- Peta jalan OpenStreetMap, pencarian alamat Nominatim, dan font Google tidak tersedia di lingkungan uji, jadi diganti tiruan.
- Tampilan HP diuji dengan emulasi Chromium (390x800), bukan perangkat fisik. Performa di ponsel menengah belum diukur.
- Unggah foto ke penyimpanan dan GPS sungguhan belum diuji.
- Aksesibilitas baru diperiksa secara manual (label, kontras, ukuran tombol, huruf besar). Audit otomatis (misalnya Lighthouse atau axe) belum dijalankan.

## 3. Cara menjalankan ulang
```
cd tests
npm i three@0.128.0 leaflet@1.9.4 leaflet.markercluster@1.5.3
pip install playwright && playwright install chromium
python3 e2e.py
```

## 4. Navbar, menu akun, dan login Google (30 Desember 2026)
`tests/navbar_login.py navbar` (26 pemeriksaan) dan `tests/navbar_login.py login` (13 pemeriksaan) lolos. Bagian login memakai pustaka supabase-js asli dengan server Supabase dan Google yang ditiru, jadi pengaturan Google di Supabase asli tetap perlu dicoba langsung. Bagian ini juga memerlukan `npm i @supabase/supabase-js@2.45.4`.

## 5. Kelancaran, daftar laporan, dan form lapor (30 Desember 2026)
`tests/kelancaran.py` (57 pemeriksaan) lolos: antrean offline, ditolak server, penyimpanan penuh, kiriman ulang tanpa dobel, 3D gagal dimuat, tombol Back, pencarian dan filter, serta foto pada form. `e2e.py` kembali lolos (52 pemeriksaan). Panel Digital City (`#kData`) masih tersembunyi di situs, jadi `e2e.py` membukanya sendiri untuk diuji.

Semua memakai Supabase tiruan. Beranda dan daftar laporan juga dibuka dengan Supabase asli tanpa login. Mengirim laporan ke server asli dan HP fisik belum diuji.

## 6. Warna, efek kursor, dan langit kota (30 Desember 2026)
`tests/hidup.py` (`kursor`, `kota`, `isi`, `hp`) lolos: gaya kursor dan pilihannya diingat, efek berhenti saat diam, tidak menghalangi klik, mati sendiri bila perangkat meminta gerak minim, empat waktu langit dan hujan, memori kota 3D tidak menumpuk saat data berubah, saringan jenis masalah, konfeti, dan tampilan HP tanpa gulir samping. Uji lama (`e2e.py`, `kelancaran.py`, `navbar_login.py`) kembali lolos. Kelancaran (fps) di laptop dan HP fisik belum diukur.

Kursor cairan (`js/cairan.js`) ikut diuji di `hidup.py kursor`: tergambar, berhenti total saat diam, dan bisa diganti. Diuji dengan WebGL perangkat lunak; kecepatan di kartu grafis dan HP sungguhan belum diukur.
