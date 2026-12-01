# DEPLOY.md — Menayangkan NalarKu di Internet (Laptop & HP)

Setelah langkah ini, NalarKu punya **alamat internet sendiri** (misalnya `https://nalarku.onrender.com`). Aplikasinya:

- bisa dibuka kapan saja tanpa laptop menyala,
- bisa dibuka di laptop maupun HP,
- bisa **dipasang seperti aplikasi asli** di HP (ikon Si Akar di layar utama, terbuka layar penuh).

Semua layanan di bawah **gratis** dan cukup daftar memakai akun Google atau GitHub.

---

## Langkah 1 — Unggah kode ke GitHub (memakai GitHub Desktop)

1. Unduh dan pasang **GitHub Desktop**: https://desktop.github.com
2. Buka GitHub Desktop, lalu **Sign in** dengan akun GitHub `revalina-stefani`.
3. Pilih menu **File → Add local repository…**
4. Klik **Choose…**, pilih folder `2225250200_Revalina Stefani\2225250200_Revalina Stefani`, lalu klik **Add repository**.
5. Di kiri muncul daftar file yang berubah. **Pastikan file `.env` TIDAK ada di daftar** (file itu berisi API key dan sudah diatur agar tidak ikut terunggah).
6. Di kotak kiri bawah, isi **Summary**, misalnya: `Asisten Belajar RMT, tampilan baru, dan PWA`
7. Klik **Commit to main**.
8. Klik **Push origin** di bagian atas.

Kode sekarang ada di https://github.com/revalina-stefani/Rancangan-Aplikasi-Pembelajaran

## Langkah 2 — Tayangkan di Render (hosting gratis)

1. Buka https://render.com, klik **Get Started**, lalu pilih **GitHub** untuk mendaftar.
2. Izinkan Render mengakses repository `Rancangan-Aplikasi-Pembelajaran`.
3. Di dashboard Render, klik **New + → Blueprint**.
4. Pilih repository `Rancangan-Aplikasi-Pembelajaran`. Render otomatis membaca file `render.yaml`.
5. Render meminta nilai **DEEPSEEK_API_KEY**. Tempel API key OpenRouter Anda (yang diawali `sk-or-`). Kalau belum punya, kosongkan dulu; asisten tetap jalan dengan tutor lokal.
6. Klik **Apply** atau **Deploy**. Tunggu sekitar 3–5 menit sampai statusnya **Live**.
7. Alamat aplikasi tertulis di bagian atas, misalnya `https://nalarku-xxxx.onrender.com`. **Inilah link yang dibagikan ke dosen dan siswa.**

Setiap kali Anda melakukan *Push* lagi di GitHub Desktop, Render otomatis memperbarui aplikasinya.

## Langkah 3 — Buka dan pasang di HP

**Android (Chrome):**
1. Buka link aplikasi di Chrome.
2. Ketuk menu **⋮** di kanan atas, lalu **Instal aplikasi** atau **Tambahkan ke layar utama**.
3. Ikon **Si Akar** muncul di layar utama. Ketuk untuk membuka seperti aplikasi biasa.

**iPhone (Safari):**
1. Buka link aplikasi di Safari.
2. Ketuk tombol **Bagikan** (kotak dengan panah ke atas), lalu **Tambah ke Layar Utama**.

**Laptop (Chrome/Edge):** buka link, lalu klik ikon **Instal** di ujung kanan kolom alamat.

---

## Hal yang Perlu Diketahui

| Hal | Penjelasan |
|---|---|
| Server "tidur" | Di paket gratis Render, server tidur jika 15 menit tidak dipakai. Pembukaan pertama setelah tidur butuh **sekitar 1 menit**; setelah itu cepat. Buka link beberapa menit sebelum presentasi |
| Kuota AI gratis | API key gratis OpenRouter dibatasi sekitar 50 pesan per hari **untuk semua pengguna bersama**. Jika habis, asisten otomatis memakai tutor lokal |
| Offline | Halaman yang pernah dibuka tetap bisa dibuka saat sinyal lemah. Asisten Belajar tetap butuh internet |
| Keamanan | API key hanya disimpan di pengaturan Render (*Environment*), tidak pernah ada di GitHub atau di kode tampilan |
| Ketentuan layanan | Paket gratis dan batasnya bisa berubah sewaktu-waktu. Cek halaman harga Render dan OpenRouter jika ada kendala |

## Cara Cepat Tanpa Hosting (HP & laptop di Wi-Fi yang sama)

Untuk mencoba di HP tanpa menayangkan ke internet:
1. Jalankan `Jalankan-NalarKu.bat` di laptop.
2. Di jendela "NalarKu Web" tercatat alamat **Network**, misalnya `http://10.116.42.98:5173`.
3. Buka alamat itu di browser HP yang tersambung ke **Wi-Fi yang sama**.
4. Jika Windows menanyakan izin firewall, pilih **Allow / Izinkan**.

Cara ini hanya jalan selama laptop menyala.
