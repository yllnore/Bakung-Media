# Bakung Media
> **Portal Berita Digital Premium dengan Arsitektur Serverless & CMS Terintegrasi**

---

## 📖 Deskripsi Proyek

**Bakung Media** adalah platform portal berita digital modern berkinerja tinggi yang dirancang dengan pendekatan arsitektur *serverless-first*. Proyek ini terdiri dari situs berita publik yang dioptimalkan untuk kecepatan akses dan SEO (Search Engine Optimization), serta sistem manajemen konten internal (Content Management System / CMS) yang dirancang khusus untuk efisiensi alur kerja tim redaksi.

Aplikasi ini menggunakan teknologi **Next.js App Router** untuk menyajikan konten dinamis secara cepat, yang terhubung langsung dengan layanan **Supabase** untuk basis data PostgreSQL, autentikasi pengguna, dan penyimpanan media. Seluruh infrastruktur ini dideploy secara global di jaringan edge menggunakan **Cloudflare Workers** melalui OpenNext untuk memastikan latensi minimal bagi pembaca di mana pun.

---

## ✨ Fitur Utama

### 🌐 Portal Publik (Front-End)
*   **Server-Side Rendering (SSR) & Dynamic Routing**: Menyajikan konten berita terbaru secara instan dengan indeksasi SEO yang optimal.
*   **Desain Editorial Premium**: Antarmuka pengguna yang fokus pada kenyamanan membaca dan tipografi yang elegan.
*   **Kategorisasi Berita Dinamis**: Fitur filter berita secara real-time berdasarkan topik (*Nasional, Daerah, Ekonomi, Teknologi, Lifestyle, Opini*).
*   **Penghitung Tayangan (View Counter)**: Pelacakan interaksi pembaca secara dinamis untuk mengidentifikasi berita terpopuler (*Trending*).
*   **Desain Responsif**: Tata letak yang adaptif dan optimal di semua perangkat (ponsel, tablet, desktop).

### 🔑 Panel Admin & CMS (Dashboard Manggala)
*   **Autentikasi Berbasis Peran**: Pengamanan akses CMS menggunakan Supabase Auth dengan hak akses spesifik (*Admin/Editor*).
*   **Editor Teks Kaya (Rich Text Editor)**: Pembuatan dan penyuntingan artikel yang intuitif didukung oleh Tiptap Editor.
*   **Pustaka Media Terintegrasi**: Manajemen pengunggahan dan penyimpanan aset gambar langsung ke Supabase Storage.
*   **Log Aktivitas (Audit Logging)**: Pencatatan otomatis untuk setiap aksi pembuatan, pembaruan, dan penghapusan artikel demi transparansi tim editorial.
*   **Dasbor Analitis**: Visualisasi data ringkas mengenai status publikasi, draf berita, dan aktivitas terbaru.

---

## 🛠️ Tech Stack

Komponen teknologi yang digunakan dalam pengembangan Bakung Media:

### Front-End & Core
*   **Framework Utama**: Next.js (App Router)
*   **Bahasa Pemrograman**: TypeScript
*   **Framework CSS**: Tailwind CSS
*   **Library Animasi**: GSAP & Framer Motion
*   **Ikonografi**: Lucide React
*   **Editor Komponen**: Tiptap Editor

### Back-End & Infrastruktur
*   **Basis Data**: Supabase PostgreSQL
*   **Autentikasi**: Supabase Auth
*   **Penyimpanan Aset**: Supabase Storage
*   **Layanan Deployment**: Cloudflare Workers (melalui OpenNext)
*   *Catatan: Repositori ini juga memuat folder backend legacy berbasis NestJS, namun arsitektur aktif saat ini telah dimodernisasi menggunakan integrasi serverless langsung ke Supabase.*

---

## 📂 Struktur Direktori

Berikut adalah ringkasan struktur folder utama proyek Bakung Media:

```text
bakung-media/
├── docs/                     # Dokumentasi proyek dan aset pendukung
│   └── readme/
├── frontend/                 # Aplikasi Utama Next.js
│   ├── src/
│   │   ├── app/              # Next.js App Router (Halaman Publik & Rute Admin)
│   │   ├── components/       # Komponen UI yang dapat digunakan kembali
│   │   ├── lib/              # Logika inti & klien Supabase (admin-api, public-api)
│   │   └── styles/           # Direktif global CSS dan konfigurasi Tailwind
│   ├── scripts/              # Skrip pembantu untuk seeding database
│   ├── public/               # Aset statis aplikasi
│   ├── wrangler.jsonc        # Konfigurasi deploy Cloudflare Workers
│   └── package.json
└── backend/                  # API NestJS Legacy (Deprecated / Tidak digunakan lagi)
```

---

## 🚀 Panduan Memulai & Instalasi Lokal

Ikuti langkah-langkah di bawah ini untuk menjalankan proyek Bakung Media di lingkungan lokal Anda.

### Prasyarat
*   Node.js (versi 18 atau lebih baru)
*   Paket manajer `npm` atau `yarn`
*   Proyek Supabase yang aktif (Database, Auth, dan Storage terkonfigurasi)

### 1. Kloning Repositori
```bash
git clone https://github.com/yllnore/Bakung-Media.git
cd Bakung-Media/frontend
```

### 2. Instalasi Dependensi
```bash
npm install
```

### 3. Konfigurasi Environment Variables
Buat sebuah file baru bernama `.env.local` di dalam folder `frontend` dan lengkapi konfigurasi Supabase Anda:
```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://project-id-anda.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=anon-key-anda

# URL Situs
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### 4. Menjalankan Server Pengembangan
```bash
npm run dev
```
Buka browser Anda dan akses:
*   **Portal Publik**: [http://localhost:3000](http://localhost:3000)
*   **Panel CMS Admin**: [http://localhost:3000/admin/login](http://localhost:3000/admin/login)

---

## ☁️ Panduan Deployment

Proyek ini telah dikonfigurasi untuk dijalankan pada jaringan global Edge Cloudflare Workers dengan OpenNext.

1. Hubungkan akun Cloudflare Anda:
   ```bash
   npx wrangler login
   ```
2. Lakukan build dan publikasi aplikasi:
   ```bash
   npm run deploy
   ```
*Pastikan Anda telah memasukkan environment variables yang sesuai pada Dashboard Cloudflare untuk Worker `bakung-media` Anda.*

---

## 🔧 Pemecahan Masalah (Troubleshooting)

*   **Artikel Tidak Muncul di Beranda**: Pastikan rute Next.js dirender secara dinamis. Proyek ini menggunakan deklarasi `export const dynamic = "force-dynamic"` untuk menghindari caching statis yang agresif. Selain itu, pastikan status artikel di Supabase telah diatur sebagai `'published'`.
*   **Gagal Mengunggah Media**: Periksa kembali kebijakan RLS (Row Level Security) pada bucket penyimpanan `media` di Supabase Anda. Pastikan pengguna yang terautentikasi memiliki izin untuk melakukan aksi `INSERT`.

---

## 👨‍💻 Penulis & Kontak

Proyek ini dikembangkan oleh **Yllnore** sebagai bagian dari portofolio profesional untuk menunjukkan keahlian dalam pengembangan aplikasi web modern berskala besar menggunakan arsitektur modern serverless.

*   **GitHub**: [github.com/yllnore](https://github.com/yllnore)
*   **Email**: yllnore@example.com
