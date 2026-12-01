export interface Lesson {
  cards: { title: string; body: string }[];
  question: string;
  exampleSteps?: string[];
  factorNumber?: number;
  storyProblem?: boolean;
}

export const LESSONS: Record<string, Lesson> = {
  "kuadrat-dan-akar": {
    cards: [
      { title: "Kuadrat", body: "Kuadrat berarti mengalikan bilangan dengan dirinya sendiri. Contoh: 5² = 5 × 5 = 25." },
      { title: "Akar kuadrat", body: "Akar kuadrat mencari bilangan yang kuadratnya sama dengan bilangan di dalam akar. Jadi, √25 = 5." },
      { title: "Kuadrat sempurna", body: "Bilangan seperti 1, 4, 9, 16, dan 25 disebut kuadrat sempurna. Akar kuadratnya bilangan bulat." },
    ],
    question: "Tentukan nilai √144. Bilangan berapa yang jika dikuadratkan menghasilkan 144?",
  },
  "mengenal-bentuk-akar": {
    cards: [
      { title: "Akar yang hasilnya bulat", body: "√49 = 7 karena 7² = 49. Bilangan 49 adalah kuadrat sempurna." },
      { title: "Bentuk akar", body: "√50 bukan bilangan bulat karena 50 bukan kuadrat sempurna. Bentuk seperti √50 disebut bentuk akar." },
      { title: "Perkirakan letaknya", body: "Karena 49 < 50 < 64, maka 7 < √50 < 8." },
    ],
    question: "Apa perbedaan √49 dan √50? Manakah yang menghasilkan bilangan bulat?",
  },
  "sifat-dasar-bentuk-akar": {
    cards: [
      { title: "Akar dari kuadrat", body: "Untuk bilangan positif a, √(a²) = a. Contoh: √(6²) = 6." },
      { title: "Akar dari perkalian", body: "Untuk bilangan tidak negatif, √(a × b) = √a × √b." },
      { title: "Gunakan sifatnya", body: "Karena 20 = 4 × 5, maka √20 = √4 × √5. Sifat ini membantu menyederhanakan akar." },
    ],
    question: "Tuliskan √45 sebagai perkalian akar dengan menggunakan faktor kuadrat sempurna terbesar.",
  },
  "faktor-kuadrat-sempurna": {
    cards: [
      { title: "Cari faktor", body: "Faktor 20 adalah bilangan yang membagi 20 tanpa sisa: 1, 2, 4, 5, 10, dan 20." },
      { title: "Saring kuadrat sempurna", body: "Dari faktor 20, bilangan 1 dan 4 adalah kuadrat sempurna. Faktor kuadrat terbesar selain 1 adalah 4." },
      { title: "Pilih yang terbesar", body: "Untuk 72, faktor kuadrat sempurnanya adalah 4, 9, dan 36. Pilih 36 agar penyederhanaan lebih singkat." },
    ],
    question: "Faktor kuadrat sempurna terbesar dari 48 adalah berapa?",
    factorNumber: 72,
  },
  "menyederhanakan-akar": {
    cards: [
      { title: "Langkah 1: cari faktor", body: "Cari faktor kuadrat sempurna terbesar dari 72. Nilai itu adalah 36, sehingga 72 = 36 × 2." },
      { title: "Langkah 2: pisahkan akar", body: "Gunakan sifat perkalian: √72 = √36 × √2." },
      { title: "Langkah 3: keluarkan akarnya", body: "√36 = 6, jadi bentuknya 6√2. Isi akar 2 tidak punya faktor kuadrat sempurna lagi." },
    ],
    question: "Sederhanakan √48 dengan mencari faktor kuadrat sempurna terbesar.",
    exampleSteps: [
      "Contoh √72: faktor kuadrat sempurna terbesar yang membagi 72 adalah 36.",
      "Tulis √72 = √36 × √2.",
      "√36 = 6, jadi √72 = 6√2. Sekarang lakukan langkah yang sama untuk √48.",
    ],
    factorNumber: 72,
  },
  "soal-cerita": {
    cards: [
      { title: "Pahami", body: "Sebuah kebun persegi memiliki luas 48 m². Yang diketahui adalah luasnya; yang ditanya panjang sisi kebun." },
      { title: "Rumuskan", body: "Luas persegi = sisi × sisi. Jadi, sisi = √luas = √48 m." },
      { title: "Hitung dan tafsirkan", body: "Sederhanakan √48. Panjang sisi harus dalam meter dan nilainya sedikit kurang dari 7 m, karena 7² = 49." },
    ],
    question: "Kebun sekolah berbentuk persegi memiliki luas 48 m² dan dirawat bersama oleh tiap kelas. Tentukan panjang sisi kebun dalam bentuk akar paling sederhana.",
    storyProblem: true,
  },
};

export const SQUARES = Array.from({ length: 15 }, (_, index) => {
  const number = index + 1;
  return { number, square: number * number };
});
