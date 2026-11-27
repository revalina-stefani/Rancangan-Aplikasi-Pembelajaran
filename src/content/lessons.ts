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
    question: "Tuliskan √20 sebagai perkalian akar dengan menggunakan faktor kuadrat sempurna terbesar.",
  },
  "faktor-kuadrat-sempurna": {
    cards: [
      { title: "Cari faktor", body: "Faktor 20 adalah bilangan yang membagi 20 tanpa sisa: 1, 2, 4, 5, 10, dan 20." },
      { title: "Saring kuadrat sempurna", body: "Dari faktor 20, bilangan 1 dan 4 adalah kuadrat sempurna. Faktor kuadrat terbesar selain 1 adalah 4." },
      { title: "Pilih yang terbesar", body: "Untuk 72, faktor kuadrat sempurnanya adalah 4, 9, dan 36. Pilih 36 agar penyederhanaan lebih singkat." },
    ],
    question: "Faktor kuadrat sempurna terbesar dari 72 adalah berapa?",
    factorNumber: 72,
  },
  "menyederhanakan-akar": {
    cards: [
      { title: "Langkah 1: cari faktor", body: "Cari faktor kuadrat sempurna terbesar dari 72. Nilai itu adalah 36, sehingga 72 = 36 × 2." },
      { title: "Langkah 2: pisahkan akar", body: "Gunakan sifat perkalian: √72 = √36 × √2." },
      { title: "Langkah 3: keluarkan akarnya", body: "√36 = 6, jadi bentuknya 6√2. Isi akar 2 tidak punya faktor kuadrat sempurna lagi." },
    ],
    question: "Sederhanakan √72 dengan mencari faktor kuadrat sempurna terbesar.",
    exampleSteps: [
      "Faktor kuadrat sempurna terbesar yang membagi 72 adalah 36.",
      "Tulis √72 = √36 × √2.",
      "Isi langkah terakhir: √36 = [bilangan berapa]?",
    ],
    factorNumber: 72,
  },
  "soal-cerita": {
    cards: [
      { title: "Pahami", body: "Sebuah taman persegi memiliki luas 72 m². Yang diketahui adalah luasnya; yang ditanya panjang sisi taman." },
      { title: "Rumuskan", body: "Luas persegi = sisi × sisi. Jadi, sisi = √luas = √72 m." },
      { title: "Hitung dan tafsirkan", body: "Sederhanakan √72. Panjang sisi harus dalam meter dan nilainya sedikit lebih dari 8 m, karena 8² = 64." },
    ],
    question: "Sebuah taman berbentuk persegi memiliki luas 72 m². Tentukan panjang sisi taman dalam bentuk akar paling sederhana.",
    storyProblem: true,
  },
};

export const SQUARES = Array.from({ length: 15 }, (_, index) => {
  const number = index + 1;
  return { number, square: number * number };
});
