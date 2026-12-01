# AI-RMT.md — Asisten Belajar: Integrasi DeepSeek, RMT, dan Cognitive Load

Dokumen ini menjelaskan bagaimana chatbot di NalarKu berperan sebagai **pembimbing proses berpikir matematis**, bukan penjawab soal.

## 1. Prinsip Utama

- **Aplikasi yang memutuskan, AI yang merangkai kalimat.** Fase RMT, tingkat bantuan, dan benar/salahnya jawaban diputuskan oleh kode backend yang bisa diuji. Model AI (DeepSeek) hanya menyusun kalimat bimbingan sesuai keputusan itu.
- **Jawaban akhir tidak pernah diberikan** sebelum siswa menemukannya sendiri. Ada dua lapis pengaman: instruksi ke AI, lalu *penjaga jawaban* yang memeriksa balasan AI. Kalau balasan memuat jawaban akhir, balasan itu diganti petunjuk dari tangga bantuan.
- **Tetap berjalan tanpa AI.** Jika API key kosong, kuota habis, atau internet putus, tutor lokal tetap membimbing dengan tangga bantuan yang sama.

## 2. Alur Satu Pesan Siswa

```
Siswa mengetik → POST /api/chat (backend)
  1. Validasi & batas pesan per menit
  2. Pemeriksa matematika lokal (math.js) menilai pesan terakhir → status + kode M1/M2/M3
  3. Keputusan pedagogis (tutorChat.js): fase RMT, tingkat bantuan, selesai/belum
  4. Instruksi sistem disusun (rmt.js) → dikirim ke DeepSeek
  5. Penjaga jawaban → balasan dikirim ke siswa
  6. Frontend mencatat fase, bantuan, kesulitan, dan beban (lokal, tanpa teks percakapan)
```

## 3. Penerapan Rigorous Mathematical Thinking (RMT)

RMT (Kinard & Kozulin, 2008) memakai teori mediasi Vygotsky dan *Mediated Learning Experience* (Feuerstein). AI berperan sebagai **mediator**. Ia menunjukkan tujuan setiap pertanyaan (intensionalitas), memastikan siswa ikut berpikir (resiprositas), memberi makna, dan menghubungkan ke situasi lain (transendensi).

| Fase RMT | Label untuk siswa | Yang dilakukan asisten | Pindah fase jika |
|---|---|---|---|
| 1. Pengembangan Fungsi Kognitif | Pemanasan berpikir | Mengajukan pertanyaan prasyarat yang melatih memberi istilah, membandingkan, mengelompokkan, dan menelusuri secara sistematis. Belum membahas penyelesaian soal | AI menilai prasyarat tercapai, atau sudah 3 kali tanya-jawab |
| 2. Pembelajaran Konten sebagai Proses | Bangun konsep | Membimbing soal latihan melalui Pahami → Rumuskan → Hitung → Tafsirkan dengan tangga bantuan | Pemeriksa lokal menyatakan jawaban benar |
| 3. Praktik Konstruksi Kognitif-Konseptual | Latihan & refleksi | Meminta siswa menjelaskan alasan langkahnya (*self-explanation*), lalu memberi soal transfer dengan konteks baru | — |

Siswa yang langsung menjawab benar di fase 1 langsung dibawa ke fase 3 (menghindari *expertise reversal*).

> Teks setiap fase ada di `backend/rmt.js` dan pertanyaan pemanasan per subtopik ada di `backend/lessonKeys.js`. Keduanya bisa disesuaikan dengan ringkasan RMT dari dosen.

## 4. Pengelolaan Cognitive Load

| Jenis beban | Penerapan di asisten |
|---|---|
| **Intrinsik** (kompleksitas materi) | Tangga bantuan 0–4 dibuka satu tingkat setiap kali jawaban belum tepat atau siswa menekan "Aku bingung". Siswa juga melaporkan beban (skala 1–5). Jika berat (4–5), langkah diperkecil, paling banyak satu elemen baru per pesan, dan bisa memakai bilangan lebih kecil sebagai jembatan |
| **Ekstrinsik** (cara penyajian) | Balasan maksimal ±3 kalimat dan satu pertanyaan per pesan. Tidak ada tabel, heading, atau LaTeX. Notasi konsisten (√, ×). Soal tidak diulang utuh. Label fase dan bantuan dibuat singkat |
| **Germane** (membangun skema) | Pertanyaan "mengapa", *self-explanation* di fase 3, soal transfer dengan konteks berbeda. Jika beban dilaporkan ringan (1–2), bantuan dikurangi (*fading*) |

### Tangga Bantuan

| Level | Nama | Isi |
|---|---|---|
| 0 | Pertanyaan pancingan | Hanya pertanyaan Sokratik |
| 1 | Arah | Mengarahkan perhatian ke informasi penting |
| 2 | Langkah | Satu langkah konkret berikutnya |
| 3 | Contoh serupa | Contoh dengan bilangan lain, siswa meniru |
| 4 | Pembahasan terpandu | Semua langkah dituntun, **langkah terakhir diisi siswa** |

## 5. Identifikasi Kesulitan Siswa

Setiap balasan diberi label kesulitan yang terlihat dari pesan siswa:

- **konsep**: belum paham arti kuadrat, akar, atau faktor
- **prosedur**: keliru langkah atau perhitungan. Kode M1/M2/M3 dari pemeriksa lokal juga dicatat
- **konteks**: sulit mengubah soal cerita menjadi model matematika

Catatan (fase, tingkat bantuan, beban, kesulitan, kode kesalahan) disimpan di `localStorage` perangkat dengan kunci `nalarku.tutorLog.v1` untuk bahan analisis penelitian. Teks percakapan tidak disimpan.

## 6. Keamanan API Key

- API key hanya ada di file `.env` di backend. File ini masuk `.gitignore` dan tidak pernah di-commit.
- Variabel tanpa awalan `VITE_` tidak pernah dimasukkan ke bundle frontend. Frontend hanya memanggil `/api/chat` milik backend sendiri.
- Kunci jawaban soal juga hanya ada di backend (`lessonKeys.js`).
- Endpoint `/api/health` hanya melaporkan penyedia dan model, bukan API key.
- Batas pesan per menit melindungi kuota API key gratis.

## 7. Pilihan Penyedia API

| Penyedia | Biaya | Pengaturan `.env` |
|---|---|---|
| OpenRouter + model DeepSeek `:free` | Gratis, dengan batas harian. Ketersediaan model gratis bisa berubah | `DEEPSEEK_BASE_URL=https://openrouter.ai/api/v1`, `DEEPSEEK_MODEL=deepseek/...:free` |
| API resmi DeepSeek | Berbayar (isi saldo), sangat murah | `DEEPSEEK_BASE_URL=https://api.deepseek.com`, `DEEPSEEK_MODEL=deepseek-chat` |
| Tanpa API key | Gratis | Tutor lokal saja |

## 8. File Terkait

| File | Isi |
|---|---|
| `backend/ai.js` | Klien API (format kompatibel OpenAI) |
| `backend/rmt.js` | Fase RMT, tangga bantuan, aturan beban kognitif, penyusun instruksi AI |
| `backend/lessonKeys.js` | Soal, kunci, miskonsepsi, pertanyaan pemanasan, petunjuk, soal transfer per subtopik |
| `backend/tutorChat.js` | Keputusan pedagogis, penjaga jawaban, fallback lokal |
| `backend/tutorChat.test.js` | Unit test |
| `src/components/TutorChat.tsx` | Antarmuka chat, `RmtStepper.tsx`, `LoadCheck.tsx`, `ChatMessages.tsx` |

## Rujukan

- Kinard, J. T., & Kozulin, A. (2008). *Rigorous Mathematical Thinking: Conceptual Formation in the Mathematics Classroom*. Cambridge University Press.
- Feuerstein, R., Rand, Y., & Hoffman, M. B. (1979). *The Dynamic Assessment of Retarded Performers*. University Park Press.
- Sweller, J., van Merriënboer, J. J. G., & Paas, F. (2019). Cognitive architecture and instructional design: 20 years later. *Educational Psychology Review, 31*, 261–292.
