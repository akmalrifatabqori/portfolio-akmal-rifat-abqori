# Portfolio Akmal Rifat Abqori

Website portofolio pribadi Akmal Rifat Abqori: halaman publik, formulir kontak yang tersimpan di database, dan panel admin di `/admin` untuk mengubah isi tanpa menyentuh kode.

Dibangun dengan Next.js (App Router) dan SQLite lewat better-sqlite3.

## Isi situs

- **Halaman utama** (`/`): profil, daftar karya, keahlian, tentang, dan kontak. Ada tombol tema terang/gelap.
- **Formulir kontak** (`POST /api/contact`): divalidasi di server, lalu pesan disimpan ke tabel `messages`.
- **Panel admin** (`/admin`): login dengan satu password. Bisa menandai dan menghapus pesan, menambah dan menghapus karya, menambah dan menghapus keahlian, serta mengubah profil.

## Menjalankan di komputer sendiri

Butuh Node.js 20 atau lebih baru.

```bash
npm install
cp .env.example .env
npm run dev
```

Buka `http://localhost:3000`. Panel admin ada di `http://localhost:3000/admin`.

Isi `ADMIN_PASSWORD` di `.env` sebelum membuka panel admin. Kalau kosong, panel tidak bisa dipakai. `ADMIN_SECRET` sebaiknya diisi string acak panjang, contoh hasil `openssl rand -hex 32`.

## Perintah

```bash
npm run dev        # jalankan mode pengembangan
npm run build      # build produksi
npm run start      # jalankan hasil build
npm run typecheck  # cek tipe TypeScript
```

## Database

File SQLite dibuat otomatis saat server pertama kali jalan, di lokasi yang ditentukan `DATABASE_PATH` (default `./data/portfolio.db`). Tabel dan data contoh awal juga dibuat otomatis, jadi tidak ada langkah migrasi manual.

Tabel yang dipakai:

| Tabel | Isi |
| --- | --- |
| `profile` | satu baris berisi nama, peran, tagline, bio, lokasi, email, WhatsApp, dan tautan sosial |
| `works` | karya: judul, kategori, tahun, deskripsi, tautan, gambar |
| `skills` | keahlian: nama, level 0-100, kategori |
| `messages` | pesan dari formulir kontak beserta status baca |

Kolom `is_sample` menandai data contoh bawaan supaya mudah dibedakan dari data yang kamu isi sendiri. Data contoh aman diganti atau dihapus dari panel admin.

File `data/*.db` tidak ikut ke Git. Di hosting yang menyimpan file sementara (serverless), isi database bisa hilang setelah deploy ulang. Untuk situs yang benar-benar dipakai, jalankan di server atau VPS dengan disk tetap, atau pindahkan penyimpanan ke database terkelola.

## Struktur folder

```
app/
  page.tsx            halaman utama
  admin/page.tsx      panel admin
  admin/actions.ts    aksi server: login, hapus, tambah, ubah
  api/contact/route.ts  endpoint formulir kontak
  globals.css         seluruh gaya tampilan
  layout.tsx          kerangka dokumen dan metadata
components/
  ContactForm.tsx     formulir kontak
  WorksList.tsx       daftar karya
  ThemeToggle.tsx     tombol tema
lib/
  db.ts               koneksi, skema, data contoh awal
  content.ts          baca data dan validasi masukan
  mutations.ts        operasi tulis
  auth.ts             sesi admin
  types.ts            tipe bersama
```

## Catatan keamanan

- Sesi admin disimpan di cookie `httpOnly` yang ditandatangani HMAC dan berlaku 12 jam.
- Semua aksi admin memeriksa sesi di server sebelum menulis ke database.
- `.env` tidak pernah ikut ke Git. Jangan menaruh password atau secret di kode.
