# Roster — To-Do List

Aplikasi to-do list pribadi single-user dengan list/kategori, prioritas, subtask, dan tugas berulang.

## Struktur

```
todo-app/
├── client/        → Frontend React + Vite + Tailwind
├── server/        → Backend Node.js + Express + SQLite
└── railway.json   → Konfigurasi Railway (root directory backend)
```

## Fitur

- Tambah, edit, hapus tugas
- List/kategori dengan warna label (bisa tambah & hapus)
- Prioritas: tinggi, sedang, rendah
- Subtask/checklist di dalam satu tugas
- Tugas berulang (harian, mingguan, bulanan, tahunan) — otomatis maju ke tanggal berikutnya saat ditandai selesai
- Halaman "Hari Ini", "Semua Tugas" (dengan filter & pencarian), dan "Akan Datang" (7 hari ke depan)
- Statistik: jejak penyelesaian (heatmap), tingkat penyelesaian, distribusi prioritas
- Export data ke JSON
- Proteksi akses PIN (single-user)
- Tampilan mobile-responsive (sidebar jadi drawer di layar kecil)

## Menjalankan secara lokal

### Backend
```bash
cd server
cp .env.example .env     # lalu ganti JWT_SECRET dengan string acak
npm install
npm run dev
```
Server berjalan di `http://localhost:4000`.

### Frontend
```bash
cd client
cp .env.example .env
npm install
npm run dev
```
Buka `http://localhost:5173`. Saat pertama kali dibuka, Anda akan diminta membuat PIN.

## Deploy ke Railway (backend) + Netlify (frontend)

Pola sama seperti project jurnal sebelumnya:

**Railway:**
1. New Project → Deploy from GitHub repo → pilih repo ini
2. File `railway.json` di root repo sudah mengatur root directory ke `server` secara otomatis — tidak perlu setting manual
3. Tambahkan environment variable `JWT_SECRET` (string acak yang panjang)
4. Settings → Networking → Generate Domain, catat URL-nya

**Netlify:**
1. Add new site → Import an existing project → pilih repo yang sama
2. Base directory: `client`, Build command: `npm run build`, Publish directory: `dist` (bukan `client/dist`)
3. Environment variable: `VITE_API_URL` = URL Railway + `/api` (wajib pakai `https://` di depan)
4. Deploy, lalu trigger deploy ulang setelah environment variable diisi

## Cara kerja tugas berulang

Saat tugas dengan pengaturan "Ulangi" (harian/mingguan/bulanan/tahunan) ditandai selesai, tugas itu **tidak hilang** — melainkan tanggal jatuh temponya otomatis maju ke periode berikutnya, status kembali jadi belum selesai, dan semua subtask-nya ikut ter-reset. Ini membuat tugas seperti "Bayar listrik" tetap muncul setiap bulan tanpa perlu dibuat ulang manual.

## Keamanan

- PIN di-hash dengan bcrypt, token sesi JWT berlaku 30 hari
- Wajib ganti `JWT_SECRET` sebelum deploy ke online
