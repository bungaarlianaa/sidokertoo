# Portal Informasi Resmi Desa Sidokerto
**Kecamatan Buduran, Kabupaten Sidoarjo, Provinsi Jawa Timur (Kode Kemendagri: 35.15.15.2003 · Kode Pos: 61252)**

Dikembangkan oleh Tim Studi Independen Teknik Informatika UNESA:
- **Qanita Khaula Artyana** — Ketua Tim, Analisis Kebutuhan & Desain UI/UX
- **Desty Putri Puspitasari** — Backend, REST API & Struktur Data
- **Bunga Arliana Nabila Syahda** — Frontend & Pengelolaan Konten

---

## Cara Menjalankan di Laptop (Untuk Demo / Presentasi)
1. Pastikan **Node.js (v18+)** sudah terpasang di laptop.
2. Buka terminal pada folder proyek ini, lalu jalankan:
   ```bash
   npm install
   npm run dev
   ```
3. Buka browser dan kunjungi **`http://localhost:3000`**.

---

## Akses Portal Admin (CMS)
1. Klik tombol **Portal Admin** di pojok kanan atas website.
2. Masukkan kredensial bawaan:
   - **Nama Pengguna:** `admin.sidokerto`
   - **Kata Sandi:** `sidokerto2026`
3. Di dalam Portal Admin, perangkat desa dapat memperbarui seluruh konten website secara mandiri melalui 5 tab tabel responsif:
   - **Beranda & Sambutan:** Ubah judul utama Hero, pengantar beranda, nama/jabatan/sambutan Kepala Desa, dan unggah foto resmi Kepala Desa.
   - **Statistik Wilayah:** Ubah jumlah RW, RT, luas (171,95 Ha BPS), penduduk, & KK per dusun (total di Beranda otomatis terhitung ulang).
   - **Struktur Desa:** Tambah/edit/hapus struktur pemerintahan desa (Kepala Desa, Sekretariat, dan Pelaksana Teknis).
   - **Berita & Draf AI:** Ketik poin kegiatan singkat lalu klik *Susun Draf dengan AI* agar Gemini membantu menyusunnya, atau edit/hapus pengumuman yang sudah terbit.
   - **Profil, Religi & Galeri:** Ubah alamat, telepon, email, jam operasional, sejarah, visi & misi, 4 batas wilayah, seluruh narasi Jelajah Religi Makam Aulia Sono, dan unggah foto dokumentasi galeri.

---

## Arsitektur Sistem (Ringkasan Untuk Laporan & Tanya Jawab Dosen)
- **Frontend (`src/`):** React + TypeScript + Tailwind CSS + animasi halus Framer Motion (`motion/react`), lengkap dengan pengaturan **Ukuran Teks: Standar | Besar** agar ramah lintas generasi (Boomer, Gen X, Milenial, Gen Z, Gen Alpha).
- **Backend (`server.ts` & `server/db.ts`):** Express.js REST API yang menyimpan seluruh pembaruan data secara persisten di `data/sidokerto-db.json` (zero-config, tidak perlu instal database terpisah saat presentasi).
- **Asisten AI Desa (`server/ai.ts`):** Layanan tanya-jawab berbasis **Google Gemini (`@google/genai`)** di sisi server yang terhubung langsung ke data desa terkini di `sidokerto-db.json` (pastikan `GEMINI_API_KEY` tersedia di `.env` saat dijalankan secara lokal di luar AI Studio).
- **Ekspor Proyek (`server/zip.ts`):** Admin dapat mengunduh arsip kode `.zip` langsung dari tombol **Unduh Proyek (.zip)** di Portal Admin.

---

## Catatan Revisi (Desember 2026)
- Peta skematik: garis pembatas dusun (kiri Makam Aulia Sono) + warna per dusun + marker Museum Mpu Tantular.
- Statistik kependudukan, informasi SD/TPS/Pasar per dusun, dan lokasi penting dapat diisi di Portal Admin → tab **Statistik Wilayah**.
- Foto perangkat desa: tab **Struktur Desa**. Foto bagan struktur: tab **Profil, Religi & Galeri**.
- Field baru otomatis dilengkapi dari `server/defaults.json` pada database lama tanpa menimpa data yang sudah diisi.

### Revisi lanjutan (19 Desember 2026)
- Total RT diperbarui menjadi **40 RT** (RT tambahan dicatat di Dusun Sono = 21 RT; ubah di Portal Admin → Statistik Wilayah jika pembagian sebenarnya berbeda). Database lama otomatis disinkronkan satu kali.
- Jam layanan di pengumuman disamakan: Senin–Kamis 08.00–15.30 WIB, Jumat 08.00–14.00 WIB.
- Peta: marker **Museum Mpu Tantular** (ungu) + legenda.
- Rincian wilayah & informasi per dusun ditampilkan tanpa tanda kurung.
