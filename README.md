# BHAP Growth Tracker

Aplikasi untuk tujuh sahabat yang mencatat pertumbuhan pribadi dalam Kristus. Antarmuka berbahasa Indonesia mendukung desktop dan ponsel. Backend menggunakan Rust, PostgreSQL, dan zona waktu Asia/Jakarta.

## Pratinjau lokal

Dengan Node.js 22 atau lebih baru, jalankan `npm ci` lalu `npm run dev`. Buka http://127.0.0.1:3000 dan masuk dengan **anggota4@example.test** serta kata sandi **contoh-bhap**. Pratinjau memakai PGlite di memori, tujuh identitas contoh, dan halaman Superadmin pada akun Darren. Data kembali ke kondisi awal saat server dimulai ulang. Login Google, email keluar, dan unduhan PDF melalui Rust membutuhkan konfigurasi layanan produksi.

## Menjalankan pengujian

- `npm test` menjalankan migrasi dan skenario aturan pada PostgreSQL melalui PGlite.
- `cargo test --locked` mengompilasi kedua handler Rust dan memeriksa penyusunan dokumen PDF.

## Aktivasi produksi

1. Hubungkan Neon PostgreSQL dan Neon Auth ke lingkungan Production di Vercel. Gunakan domain produksi sebagai trusted domain pada cabang Neon Auth dan aktifkan provider Google serta login email dan kata sandi. Gunakan kredensial Google OAuth milik proyek untuk penggunaan produksi sesuai panduan Neon.
2. Isi `BHAP_DARREN_EMAIL` pada lingkungan Production dengan email Darren. Pemeriksaan pertama pada `GET /api/tracker` menyiapkan skema privat dari migrasi 001, 002, 004, 005, dan 006 jika skema belum ada, lalu menerapkan migrasi 007 untuk memisahkan pengelola dari anggota. Jika skema lengkap, pemeriksaan mempertahankan catatan yang ada. Profil Darren ditautkan pada saat bootstrap. Email enam anggota lainnya dapat ditetapkan setelah dikonfirmasi.
3. Tambahkan konfigurasi penjadwal dan pengirim email di bawah. Verifikasi pengirim di Resend. Jadwal menerbitkan rekap mingguan pada Minggu dan PDF bulan sebelumnya pada tanggal 8 waktu WIB.

| Variabel server | Kegunaan |
| --- | --- |
| DATABASE_URL | Koneksi PostgreSQL dengan akses ke skema bhap |
| NEON_AUTH_BASE_URL | URL Managed Better Auth dari cabang produksi Neon |
| BHAP_DARREN_EMAIL | Email Darren untuk penyiapan profil anggota awal |
| BHAP_PANEL_EMAIL | Email akun pengelola terpisah di /admin |
| BHAP_PANEL_PASSWORD_HASH | Hash PBKDF2-HMAC-SHA256 pengelola, format salt.hash dalam Base64URL tanpa padding, 600.000 iterasi |
| BHAP_APP_ORIGIN | Origin HTTPS aplikasi, dengan default `https://bhap-growth-tracker.vercel.app` |
| CRON_SECRET | Rahasia untuk otorisasi penjadwal |
| RESEND_API_KEY | Kredensial pengiriman email laporan |
| REPORT_FROM | Alamat pengirim yang terverifikasi |

## Aturan laporan

- Entri boleh disimpan hingga akhir hari ke-7 setelah tanggal catatan, waktu WIB. Angka nol dan centang yang disimpan dalam keadaan kosong termasuk sudah diisi. Laporan harian lengkap setelah hasil dan refleksi diisi. Satu refleksi Pola Makan berlaku untuk semua jenis hari itu. Refleksi yang dibagikan melalui formulir baru dapat dibaca anggota di Progres Bersama. Jam Bangun menggunakan tanggal bangun dan batas jam pribadi, termasuk tepat pada patokan.
- Patokan pergantian malam adalah pukul 18.00. Jam sebelum 18.00 dibaca sebagai hari kalender berikutnya untuk malam yang dipilih. Target tengah malam dan catatan dini hari dibandingkan dalam urutan waktu yang sama.
- Tab Tidur & Bangun menggunakan tanggal malam tidur. Satu formulir menyimpan jam tidur dan jam bangun esok hari beserta masing-masing refleksi. Durasi dihitung dari pasangan jam aktual. Rata-rata pada laporan hanya menghitung malam yang memiliki durasi.
- Perubahan harian mulai paling cepat besok. Kuota mingguan, dua mingguan, dan bulanan disimpan dengan versi dan tanggal efektif. Kuota makanan menghitung jumlah kejadian. Status periode yang datanya belum lengkap tetap menunggu jika hasilnya belum dapat ditentukan.
- Laporan mingguan adalah snapshot dalam badan email. Rekap bersama menghitung ulang data yang masuk terlambat. PDF bulanan menyajikan kelengkapan dan hasil periode, termasuk rincian kuota mingguan untuk pekan yang berakhir dalam bulan tersebut.
- Service worker menyimpan kerangka aplikasi dan aset publik. Membaca atau menyimpan data anggota memerlukan koneksi.
