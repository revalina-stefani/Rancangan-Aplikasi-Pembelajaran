// ==================================================
// KUNCI PEDAGOGIS PER SUBTOPIK (hanya di backend)
// --------------------------------------------------
// Kunci jawaban sengaja disimpan di server supaya tidak terlihat
// siswa lewat kode frontend. Teks "question" HARUS sama dengan
// src/content/lessons.ts agar pemeriksa lokal (math.js) bekerja.
//
// activation : pertanyaan Fase 1 RMT (mengaktifkan fungsi kognitif)
// hints      : tangga bantuan 1–4 (arah → langkah → contoh serupa
//              → pembahasan terpandu, langkah akhir tetap diisi siswa)
// leaks      : pola yang dianggap "membocorkan" jawaban akhir
// transfer   : soal Fase 3 RMT (konteks baru)
// ==================================================

const SEP = "\\s*";
const root = (n) => `(?:√|akar|sqrt)${SEP}\\(?${SEP}${n}(?!\\d)`;
const times = `${SEP}(?:×|x|\\*|·|dikali)${SEP}`;

/** c√r, misalnya 4√3 atau "4 akar 3" */
const radical = (c, r) => new RegExp(`(?:^|[^\\d])${c}${SEP}${root(r)}`, "i");
/** √a × √b */
const product = (a, b) => new RegExp(`${root(a)}\\)?${times}${root(b)}`, "i");

export const LESSON_KEYS = {
  "kuadrat-dan-akar": {
    title: "Pengenalan Bentuk Akar",
    question: "Tentukan nilai √144. Bilangan berapa yang jika dikuadratkan menghasilkan 144?",
    answer: "√144 = 12, karena 12 × 12 = 144.",
    misconceptions: "Membagi 144 dengan 2 (menjawab 72); menganggap akar sama dengan membagi.",
    activation: [
      "Sebelum mulai, apa arti 5²? Coba jelaskan dengan kata-katamu sendiri.",
      "Sebutkan tiga bilangan kuadrat sempurna yang kamu ingat. Bagaimana cara memeriksanya?",
      "Apa bedanya 'mengkuadratkan' dan 'mencari akar kuadrat'?",
    ],
    hints: [
      "Pahami dulu: akar kuadrat mencari bilangan yang jika dikalikan dengan dirinya sendiri hasilnya 144. Kira-kira bilangannya lebih dari 10 atau kurang dari 10?",
      "Coba hitung 11 × 11. Apakah hasilnya kurang dari 144? Berarti bilangannya harus lebih besar atau lebih kecil?",
      "Contoh serupa: √81 = 9 karena 9 × 9 = 81. Lakukan cara yang sama untuk 144.",
      "Pembahasan terpandu: 10 × 10 = 100 (terlalu kecil), 11 × 11 = 121 (masih kurang). Coba bilangan berikutnya: … × … = 144. Isi sendiri bilangannya, ya.",
    ],
    leaks: [
      /√\s*144\s*=\s*12(?!\d)/i,
      /(?:^|[^\d])12\s*(?:×|x|\*)\s*12\s*=\s*144/i,
      /(?:jawaban(?:nya)?|hasil(?:nya)?|nilai(?:nya)?)\s*(?:adalah|=|:|yaitu)?\s*12(?!\d)/i,
    ],
    transfer: {
      question: "Sebuah ubin persegi luasnya 169 cm². Berapa panjang sisinya?",
      answer: "13 cm, karena 13 × 13 = 169.",
    },
  },

  "mengenal-bentuk-akar": {
    title: "Pengertian Bentuk Akar",
    question: "Apa perbedaan √49 dan √50? Manakah yang menghasilkan bilangan bulat?",
    answer: "√49 = 7 (bilangan bulat, 49 kuadrat sempurna); √50 bukan bilangan bulat karena 50 bukan kuadrat sempurna, jadi √50 adalah bentuk akar (nilainya di antara 7 dan 8).",
    misconceptions: "Menganggap semua akar menghasilkan bilangan bulat; mengira √50 = 25.",
    activation: [
      "Apa yang dimaksud bilangan kuadrat sempurna? Beri satu contoh.",
      "Coba bandingkan 7² dan 8². Bilangan apa saja yang ada di antara keduanya?",
      "Menurutmu, apakah setiap bilangan punya akar kuadrat yang bulat? Kenapa?",
    ],
    hints: [
      "Periksa satu per satu: apakah 49 adalah hasil kuadrat suatu bilangan bulat? Lalu periksa 50.",
      "Cari bilangan yang jika dikuadratkan menghasilkan 49. Lakukan hal yang sama untuk 50. Ada atau tidak?",
      "Contoh serupa: √36 = 6 (bulat), sedangkan √37 tidak bulat karena 37 bukan kuadrat sempurna.",
      "Pembahasan terpandu: 7² = 49 dan 8² = 64. Karena 50 ada di antara 49 dan 64, √50 ada di antara … dan … . Tuliskan kesimpulanmu sendiri: mana yang bulat?",
    ],
    leaks: [],
    transfer: {
      question: "Manakah yang termasuk bentuk akar: √81 atau √80? Jelaskan alasanmu.",
      answer: "√80 adalah bentuk akar (80 bukan kuadrat sempurna); √81 = 9.",
    },
  },

  "sifat-dasar-bentuk-akar": {
    title: "Sifat Dasar Bentuk Akar",
    question: "Tuliskan √45 sebagai perkalian akar dengan menggunakan faktor kuadrat sempurna terbesar.",
    answer: "√45 = √9 × √5 (= 3√5).",
    misconceptions: "Memakai faktor yang bukan kuadrat sempurna (√3 × √15); perkalian faktor tidak sama dengan 45.",
    activation: [
      "Apa arti sifat √(a × b) = √a × √b? Coba jelaskan dengan contoh √(4 × 9).",
      "Sebutkan faktor-faktor dari 45. Bagaimana cara kamu memastikan tidak ada yang terlewat?",
      "Di antara faktor 45, mana yang termasuk kuadrat sempurna?",
    ],
    hints: [
      "Daftar dulu pasangan faktor 45. Lalu tandai faktor yang merupakan kuadrat sempurna.",
      "Pilih faktor kuadrat sempurna terbesar, lalu tulis 45 = (faktor itu) × (sisanya). Setelah itu pakai sifat √(a × b) = √a × √b.",
      "Contoh serupa: √20 = √(4 × 5) = √4 × √5. Lakukan cara yang sama untuk 45.",
      "Pembahasan terpandu: faktor 45 adalah 1, 3, 5, 9, 15, 45. Faktor kuadrat sempurnanya 9. Jadi √45 = √(9 × …) = √… × √… . Isi sendiri titik-titiknya.",
    ],
    leaks: [product(9, 5), product(5, 9), radical(3, 5), /45\s*=\s*9\s*(?:×|x|\*)\s*5/i],
    transfer: {
      question: "Tuliskan √18 sebagai perkalian akar dengan faktor kuadrat sempurna terbesar.",
      answer: "√18 = √9 × √2.",
    },
  },

  "faktor-kuadrat-sempurna": {
    title: "Menentukan Faktor Kuadrat Sempurna",
    question: "Faktor kuadrat sempurna terbesar dari 48 adalah berapa?",
    answer: "16, karena 48 = 16 × 3 dan 3 tidak punya faktor kuadrat lagi.",
    misconceptions: "M1: memilih 4 (kuadrat sempurna tetapi bukan yang terbesar); M2: memilih 8 atau 12 (bukan kuadrat sempurna).",
    activation: [
      "Apa itu faktor suatu bilangan? Coba sebutkan faktor dari 12.",
      "Sebutkan bilangan kuadrat sempurna dari 1 sampai 50. Strategi apa yang kamu pakai supaya tidak ada yang terlewat?",
      "Kalau ada dua faktor kuadrat sempurna, mengapa kita memilih yang terbesar?",
    ],
    hints: [
      "Mulai dari daftar kuadrat sempurna: 4, 9, 16, 25, 36, … Mana saja yang bisa membagi 48 tanpa sisa?",
      "Bagi 48 dengan setiap kuadrat sempurna yang cocok. Bandingkan, mana yang paling besar?",
      "Contoh serupa: faktor kuadrat sempurna dari 72 adalah 4, 9, dan 36. Yang terbesar 36. Lakukan cara yang sama untuk 48.",
      "Pembahasan terpandu: 48 ÷ 4 = 12 (bisa), 48 ÷ 9 tidak bulat, 48 ÷ 16 = … , 48 ÷ 25 tidak bulat, 48 ÷ 36 tidak bulat. Dari yang bisa, pilih yang terbesar.",
    ],
    leaks: [
      /terbesar[^.?!\n]{0,25}(?:^|[^\d])16(?!\d)/i,
      /(?:^|[^\d])16(?!\d)[^.?!\n]{0,25}terbesar/i,
      /48\s*=\s*16\s*(?:×|x|\*)\s*3/i,
      /48\s*÷\s*16\s*=\s*3/i,
    ],
    transfer: {
      question: "Berapa faktor kuadrat sempurna terbesar dari 75?",
      answer: "25, karena 75 = 25 × 3.",
    },
  },

  "menyederhanakan-akar": {
    title: "Menyederhanakan Bentuk Akar",
    question: "Sederhanakan √48 dengan mencari faktor kuadrat sempurna terbesar.",
    answer: "√48 = √16 × √3 = 4√3.",
    misconceptions: "M1: 2√12 (memakai faktor 4, belum paling sederhana); M2: 3√16 (mengeluarkan faktor bukan kuadrat sempurna); M3: 16√3 (mengeluarkan kuadratnya, bukan akarnya).",
    activation: [
      "Apa arti 'bentuk akar paling sederhana'? Bagaimana kamu tahu suatu bentuk akar sudah paling sederhana?",
      "Apa saja faktor kuadrat sempurna dari 12? Bagaimana kamu mencarinya?",
      "Pada √(9 × 2), bilangan apa yang keluar dari akar: 9 atau 3? Kenapa?",
    ],
    hints: [
      "Pahami dulu: cari kuadrat sempurna (4, 9, 16, 25, 36, …) yang bisa membagi 48. Mana yang terbesar?",
      "Tulis 48 = (faktor kuadrat terbesar) × (sisanya). Lalu pisahkan menjadi dua akar dengan sifat √(a × b) = √a × √b.",
      "Contoh serupa: √50 = √(25 × 2) = √25 × √2 = 5√2. Lakukan langkah yang sama untuk √48.",
      "Pembahasan terpandu: faktor kuadrat 48 adalah 4 dan 16, pilih 16. √48 = √16 × √3. Sekarang hitung sendiri √16 = … , jadi √48 = …√3.",
    ],
    leaks: [radical(4, 3), /√\s*48\s*=\s*4\s*√/i],
    transfer: {
      question: "Sederhanakan √98.",
      answer: "√98 = √49 × √2 = 7√2.",
    },
  },

  "soal-cerita": {
    title: "Soal Cerita: Sisi Persegi dari Luas",
    question: "Kebun sekolah berbentuk persegi memiliki luas 48 m² dan dirawat bersama oleh tiap kelas. Tentukan panjang sisi kebun dalam bentuk akar paling sederhana.",
    answer: "Sisi = √48 m = √16 × √3 = 4√3 m (sekitar 6,9 m).",
    misconceptions: "Membagi luas dengan 4 (rumus keliling, menjawab 12 m); lupa satuan; berhenti di √48 tanpa menyederhanakan; 2√12 (M1).",
    activation: [
      "Apa yang diketahui dan apa yang ditanyakan pada soal ini? Coba tuliskan dengan kata-katamu.",
      "Bagaimana hubungan luas persegi dengan panjang sisinya?",
      "Apa bedanya rumus luas dan keliling persegi? Mana yang cocok untuk soal ini?",
    ],
    hints: [
      "Langkah Pahami: yang diketahui luas 48 m², yang ditanya panjang sisi. Rumus apa yang menghubungkan luas dan sisi persegi?",
      "Langkah Rumuskan: luas = sisi × sisi, jadi sisi = √luas. Tulis model matematikanya, lalu sederhanakan akarnya.",
      "Contoh serupa: taman persegi seluas 50 m² punya sisi √50 = √25 × √2 = 5√2 m. Pakai cara yang sama untuk kebunmu.",
      "Pembahasan terpandu: sisi = √48 = √16 × √3. Hitung √16 sendiri, lalu tuliskan jawaban lengkap dengan satuan. Langkah Tafsirkan: apakah hasilnya masuk akal (7 × 7 = 49)?",
    ],
    leaks: [radical(4, 3)],
    transfer: {
      question: "Lantai musala berbentuk persegi seluas 72 m² akan dibersihkan bersama saat kerja bakti. Berapa panjang sisinya?",
      answer: "√72 = √36 × √2 = 6√2 m (sekitar 8,5 m).",
    },
  },
};

export function findLessonKey(topicId) {
  return Object.prototype.hasOwnProperty.call(LESSON_KEYS, topicId)
    ? LESSON_KEYS[topicId]
    : undefined;
}
