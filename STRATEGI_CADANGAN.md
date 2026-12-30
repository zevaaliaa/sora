# Strategi cadangan data SORA

Database SORA ada di Supabase (proyek `sora-lingkungan`). Sepengetahuan kami paket gratis Supabase tidak menyediakan cadangan otomatis. Periksa di Dashboard, menu Database lalu Backups, untuk memastikan kondisi paket Anda.

## Yang disarankan
1. **Sebelum lomba dan sebelum produksi:** naikkan ke paket yang memiliki cadangan harian otomatis, atau aktifkan Point-in-Time Recovery bila tersedia.
2. **Cadangan manual mingguan (gratis):** Dashboard, Database, Backups, atau jalankan `pg_dump` memakai connection string proyek, lalu simpan berkas hasilnya di tempat terpisah.
3. **Foto laporan:** bucket penyimpanan `laporan` tidak ikut cadangan database. Unduh berkala dengan Supabase CLI (`supabase storage cp`) atau lewat Dashboard.
4. **Ekspor operasional:** admin dapat mengunduh laporan operasional (CSV) dari Panel admin, tab Wawasan.
5. **Uji pemulihan:** minimal sekali, pulihkan cadangan ke proyek uji untuk memastikan berkasnya bisa dipakai.

## Yang perlu dijaga
- Jangan menyimpan kunci `service_role` di kode situs. Situs ini hanya memakai kunci publik (publishable).
- Perubahan skema tercatat di Dashboard, menu Database, Migrations.
