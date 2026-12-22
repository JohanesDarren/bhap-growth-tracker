# BHAP Growth Tracker

Aplikasi untuk tujuh sahabat yang mencatat pertumbuhan pribadi dalam Kristus. Antarmuka berbahasa Indonesia mendukung desktop dan ponsel. Backend menggunakan Rust, PostgreSQL, dan zona waktu Asia/Jakarta.

## Pratinjau lokal

Dengan Node.js 22 atau lebih baru, jalankan `npm ci` lalu `npm run dev`. Buka http://127.0.0.1:3000 dan masuk dengan **anggota4@example.test** serta kata sandi **contoh-bhap**. Pratinjau memakai PGlite di memori, tujuh identitas contoh, dan halaman Superadmin pada akun Darren. Data kembali ke kondisi awal saat server dimulai ulang. Login Google, email keluar, dan unduhan PDF melalui Rust membutuhkan konfigurasi layanan produksi.

## Menjalankan pengujian

- `npm test` menjalankan migrasi dan skenario aturan pada PostgreSQL melalui PGlite.
- `cargo test --locked` mengompilasi kedua handler Rust dan memeriksa penyusunan dokumen PDF.

## Aktivasi produksi

1. Pada proyek Supabase, jalankan berurutan `db/001_tracker.sql`, `db/002_actions.sql`, `db/003_supabase_auth.sql`, `db/004_reflections_wake.sql`, `db/005_member_activity.sql`, dan `db/006_sleep_duration.sql`. Tanggal migrasi awal menjadi tanggal aktivasi anggota. Skema privat bernama `bhap`. Gunakan pooler PostgreSQL dengan TLS untuk koneksi server. Biarkan skema tersebut di luar daftar skema Data API.
2. Isi email asli ketujuh anggota pada `bhap.members`. Tetapkan satu anggota sebagai Superadmin. Contoh perintah SQL berparameter untuk penyiapan awal ialah `update bhap.members set email=lower($1), admin=$2 where id=$3`. Periksa pemetaan ID dan nama dari tabel sebelum mengisi.
3. Di Supabase Auth, aktifkan konfirmasi email dan provider Google. Atur URL situs dan redirect ke domain Vercel yang dipakai. Pada OAuth client Google, masukkan callback yang ditampilkan Supabase. Aktifkan hook **Before User Created** dengan fungsi `bhap.before_user_created`. Hook menyaring email saat pendaftaran. API memeriksa kembali keanggotaan serta status verifikasi pada setiap permintaan.
4. Hubungkan proyek ke Vercel. Root proyek memuat `Cargo.toml`, direktori fungsi `api/`, dan aset statis `public/`. Pilih preset **Other**. Tambahkan variabel lingkungan di bawah. Verifikasi pengirim di Resend. Konfigurasi jadwal memanggil fungsi laporan pada jam 23 WIB setiap hari. Minggu menerbitkan email mingguan dan tanggal 8 menerbitkan PDF bulan sebelumnya. Menit pengiriman mengikuti pelaksanaan penjadwal Vercel.
5. Pasang domain tujuan `growth-tracker.vercel.app` jika tersedia di akun Vercel. Setelah deploy, uji login kedua metode, instalasi pada iPhone dan Android, serta pengiriman email dengan penerima uji sebelum memasukkan data pribadi.

| Variabel server | Kegunaan |
| --- | --- |
| DATABASE_URL | Koneksi PostgreSQL dengan akses ke skema bhap |
| SUPABASE_URL | URL proyek Auth |
| SUPABASE_ANON_KEY | Publishable key atau anon key untuk login |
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
