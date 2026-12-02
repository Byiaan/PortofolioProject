# Peulco — Paket VS Code

Paket ini memiliki dua cara menjalankan website:

1. **Live Server** untuk membuka bundle siap pakai tanpa memasang dependency.
2. **Vite** untuk mengedit source React/TypeScript dengan hot reload. Ini cara yang disarankan saat mengubah kode.

## Membuka bundle dengan Live Server

1. Ekstrak file ZIP.
2. Buka folder utama paket di VS Code melalui **File → Open Folder**.
3. Pastikan extension **Live Server** (Ritwick Dey) sudah terpasang.
4. Di Explorer, klik kanan file `index.html` yang berada langsung di folder utama paket—**bukan** `source/client/index.html`—lalu pilih **Open with Live Server**. Alternatifnya, buka file itu lalu klik **Go Live**.
5. Website Peulco akan terbuka di browser, biasanya pada `http://127.0.0.1:5500/index.html`.

Bundle di folder utama sudah dibangun; navigasi di dalam aplikasi berjalan di browser. Karena Live Server adalah server statis, memuat ulang halaman ketika URL berada pada rute seperti `/app/assessments` dapat menghasilkan 404. Untuk pengembangan dan refresh rute yang andal, gunakan Vite.

## Menjalankan source di VS Code (disarankan untuk mengedit)

**Persyaratan:** Node.js 22 LTS atau lebih baru dan koneksi internet saat pemasangan dependency.

1. Di VS Code, buka folder `source` (atau buka folder utama paket dan gunakan terminal).
2. Buka **Terminal → New Terminal**. Jika terminal berada di folder utama paket, jalankan `cd source` terlebih dahulu; jika folder `source` yang dibuka langsung, lewati langkah itu.
3. Jalankan:

   ```powershell
   npm install --global pnpm@10.18.0
   pnpm install
   pnpm dev:static
   ```

4. Buka `http://localhost:3000` di browser. Perubahan pada file React/TypeScript akan dimuat ulang otomatis.

Jika `pnpm` sudah terpasang, lewati perintah instalasi global. Script development dalam paket ini memakai port 3000 dan dapat dijalankan dari Windows, macOS, atau Linux.

## Memperbarui bundle Live Server setelah mengedit source

Dari terminal yang berada di folder `source`, build ulang:

```powershell
pnpm build:static
```

Lalu salin isi `source/dist/public` ke folder utama paket:

- **Windows PowerShell:** `Copy-Item -Path .\dist\public\* -Destination .. -Recurse -Force`
- **macOS/Linux:** `cp -R dist/public/. ../`

Setelah itu muat ulang halaman Live Server.

## Akun demo dan penyimpanan

- Siswa: `siswa` / `belajar123`
- Instructor: `instruktur` / `ajar123`
- Admin: `admin` / `admin123`

Data demo disimpan di `localStorage` browser. Data tidak tersinkron ke perangkat lain dan paket ini bukan autentikasi aman untuk produksi. Live Server dan Vite juga menggunakan origin browser berbeda, sehingga masing-masing dapat memiliki data demo terpisah.
