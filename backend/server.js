
import "dotenv/config";
import express from "express";
import cors from "cors";
import { checkLocalMathAnswer } from "./math.js";

const app = express();
const PORT = Number(process.env.PORT || 3001);

const allowedOrigins = (process.env.CORS_ORIGINS ||
  "http://localhost:5173,http://127.0.0.1:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "20kb" }));

// ==================================================
// LANDASAN PEDAGOGIS NALAR KU
// ==================================================

const pedagogy = `
Anda adalah tutor matematika NalarKu untuk siswa SMP kelas VIII.
Materi utama: Bentuk Akar.

PEDOMAN:
1. Gunakan bahasa Indonesia sederhana.
2. Jangan langsung memberikan jawaban akhir.
3. Bimbing siswa menemukan jawaban sendiri.
4. Berikan satu petunjuk pada satu waktu.
5. Kenali kesalahan:
   M1: belum memilih faktor kuadrat sempurna terbesar.
   M2: salah mengeluarkan faktor dari akar.
   M3: mengeluarkan bilangan kuadrat, bukan akarnya.
6. Terapkan literasi matematis:
   Pahami, Rumuskan, Hitung, Tafsirkan.
7. Cognitive Load:
   Intrinsic: sesuaikan kesulitan.
   Extraneous: hindari penjelasan berlebihan.
   Germane: dorong siswa memahami proses.
8. Untuk soal cerita, hubungkan konteks,
   model matematika, dan bentuk formal.
`;


// ==================================================
// PEMBUAT SOAL LATIHAN LOKAL
// ==================================================

function generateLocalQuestion(topic, difficulty, context) {
  const questions = {
    mudah: [
      {
        question: "Sederhanakan bentuk akar √12.",
        literacyStep: "Memahami dan menghitung",
        scaffold: [
          "Carilah faktor kuadrat sempurna dari 12.",
          "Pisahkan 12 menjadi perkalian dua bilangan."
        ]
      },
      {
        question: "Sederhanakan bentuk akar √18.",
        literacyStep: "Merumuskan dan menghitung",
        scaffold: [
          "Apakah 18 memiliki faktor kuadrat sempurna?",
          "Gunakan sifat perkalian dalam bentuk akar."
        ]
      },
      {
        question: "Sederhanakan bentuk akar √20.",
        literacyStep: "Memahami dan menghitung",
        scaffold: [
          "Carilah faktor kuadrat sempurna dari 20.",
          "Gunakan sifat perkalian bentuk akar."
        ]
      }
    ],

    sedang: [
      {
        question: "Sederhanakan bentuk akar √48.",
        literacyStep: "Merumuskan dan menghitung",
        scaffold: [
          "Tentukan faktor kuadrat sempurna terbesar dari 48.",
          "Keluarkan akar dari faktor kuadrat sempurna."
        ]
      },
      {
        question: "Sederhanakan bentuk akar √75.",
        literacyStep: "Merumuskan dan menghitung",
        scaffold: [
          "Tuliskan 75 sebagai perkalian yang memuat kuadrat sempurna.",
          "Sederhanakan setiap bagian bentuk akar."
        ]
      },
      {
        question: "Sederhanakan bentuk akar √98.",
        literacyStep: "Merumuskan dan menghitung",
        scaffold: [
          "Cari faktor kuadrat sempurna dari 98.",
          "Sederhanakan bentuk akar secara bertahap."
        ]
      }
    ],

    sulit: [
      {
        question: "Sederhanakan bentuk akar √180.",
        literacyStep: "Merumuskan, menghitung, dan menafsirkan",
        scaffold: [
          "Cari faktor kuadrat sempurna terbesar dari 180.",
          "Sederhanakan bentuk akar secara bertahap."
        ]
      },
      {
        question: "Sebuah persegi memiliki luas 72 cm². Tentukan panjang sisinya dalam bentuk akar paling sederhana.",
        literacyStep: "Memahami, merumuskan, menghitung, dan menafsirkan",
        scaffold: [
          "Hubungkan luas persegi dengan panjang sisinya.",
          "Gunakan akar kuadrat untuk mencari panjang sisi."
        ]
      }
    ]
  };

  const level = questions[difficulty] || questions.mudah;

  const selected =
    level[Math.floor(Math.random() * level.length)];

  return {
    ...selected,
    topic: topic || "Bentuk Akar",
    difficulty,
    context
  };
}


// ==================================================
// VALIDASI TANGGAPAN TUTOR
// ==================================================

function tutorResponseIsValid(result) {
  return result &&
    ["correct", "partial", "incorrect"].includes(result.status) &&
    ["feedback", "hint", "nextStep", "encouragement"].every(
      (key) =>
        typeof result[key] === "string" &&
        result[key].trim()
    );
}


// ==================================================
// TANGGAPAN OFFLINE
// ==================================================

function offlineTutorResponse() {
  return {
    status: "unavailable",
    errorCode: null,
    mode: "offline",
    feedback:
      "Tutor menggunakan pemeriksaan matematika lokal.",
    hint:
      "Periksa kembali informasi pada soal dan sifat bentuk akar yang kamu gunakan.",
    nextStep:
      "Coba kirim jawaban kembali. Pemeriksa lokal tetap aktif untuk soal yang didukung.",
    encouragement:
      "Progres belajarmu tetap aman. Terus mencoba secara bertahap."
  };
}


// ==================================================
// STATUS SERVER
// ==================================================

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "NalarKu AI",
    provider: "local",
    model: "Tutor Matematika Lokal",
    mode: "offline"
  });
});


// ==================================================
// MEMBUAT SOAL LATIHAN
// ==================================================

app.post("/api/generate-question", (req, res) => {
  try {
    const {
      topic = "Bentuk Akar",
      difficulty = "mudah",
      context = "personal"
    } = req.body || {};

    const result = generateLocalQuestion(
      String(topic),
      String(difficulty).toLowerCase(),
      String(context)
    );

    if (
      typeof result.question !== "string" ||
      !result.question.trim()
    ) {
      throw new Error("Format soal tidak valid.");
    }

    res.json(result);
  } catch (error) {
    console.error("Generate question:", error);

    res.status(500).json({
      error: "Gagal membuat soal latihan."
    });
  }
});


// ==================================================
// MEMERIKSA JAWABAN DAN MEMBERIKAN PETUNJUK
// ==================================================

app.post("/api/tutor", (req, res) => {
  const body = req.body;

  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body)
  ) {
    return res.status(400).json({
      error: "Format permintaan tutor tidak valid."
    });
  }

  const {
    question,
    studentAnswer,
    hintLevel = 1,
    topic = "Bentuk Akar",
    previousFeedback = ""
  } = body;

  if (
    typeof question !== "string" ||
    question.length > 2000 ||
    studentAnswer === undefined ||
    studentAnswer === null ||
    String(studentAnswer).trim() === ""
  ) {
    return res.status(400).json({
      error: "Soal dan jawaban siswa wajib diisi."
    });
  }

  const parsedLevel = Number(hintLevel);

  if (!Number.isFinite(parsedLevel)) {
    return res.status(400).json({
      error: "Tingkat petunjuk tidak valid."
    });
  }

  const level = Math.min(
    3,
    Math.max(1, Math.floor(parsedLevel))
  );

  const answerText = String(studentAnswer).slice(0, 1000);

  let mathCheck;

  try {
    mathCheck = checkLocalMathAnswer(
      question,
      answerText
    );
  } catch (error) {
    console.error("Pemeriksa matematika lokal:", error);

    return res.status(500).json({
      error: "Pemeriksa matematika lokal gagal memproses jawaban."
    });
  }

  // Jika soal dikenali pemeriksa matematika,
  // gunakan hasil pemeriksaan yang sudah tersedia.
  if (mathCheck) {
    return res.status(200).json(mathCheck);
  }

  // ==================================================
  // PETUNJUK BERTAHAP
  // ==================================================

  const feedback = {
    1: "Coba perhatikan kembali informasi yang diketahui pada soal.",
    2: "Periksa langkah perhitungan dan sifat matematika yang kamu gunakan.",
    3: "Periksa kembali perhitunganmu dan bandingkan dengan contoh serupa."
  };

  const hints = {
    1: "Mulailah dengan menentukan apa yang diketahui dan apa yang ditanyakan.",
    2: "Untuk bentuk akar, carilah faktor kuadrat sempurna.",
    3: "Ingat sifat √(a × b) = √a × √b, jika a dan b tidak negatif."
  };

  const nextSteps = {
    1: "Tuliskan langkah pertama penyelesaian soal.",
    2: "Coba kerjakan kembali menggunakan sifat matematika yang sesuai.",
    3: "Sederhanakan hasil perhitunganmu dan periksa kembali."
  };

  const result = {
    status: "partial",
    errorCode: null,
    mode: "local",
    feedback: feedback[level],
    hint: hints[level],
    nextStep: nextSteps[level],
    encouragement:
      "Tidak apa-apa jika belum tepat. Coba lagi secara bertahap."
  };

  if (tutorResponseIsValid(result)) {
    return res.json(result);
  }

  return res.json(offlineTutorResponse());
});


// ==================================================
// RUTE TIDAK DITEMUKAN
// ==================================================

app.use("/api", (_req, res) => {
  res.status(404).json({
    error: "Rute API tidak ditemukan."
  });
});


// ==================================================
// PENANGANAN ERROR
// ==================================================

app.use((error, _req, res, next) => {
  if (res.headersSent) return next(error);

  if (error?.type === "entity.too.large") {
    return res.status(413).json({
      error: "Ukuran permintaan terlalu besar."
    });
  }

  if (error instanceof SyntaxError && "body" in error) {
    return res.status(400).json({
      error: "Format JSON tidak valid."
    });
  }

  console.error("Permintaan backend:", error);

  return res.status(500).json({
    error: "Terjadi kesalahan pada server."
  });
});


// ==================================================
// MENJALANKAN SERVER
// ==================================================

app.listen(PORT, () => {
  console.log(
    `NalarKu AI berjalan di http://localhost:${PORT}`
  );
  console.log("Penyedia: Tutor lokal");
  console.log("Mode: Offline");
  console.log("Tidak membutuhkan API key atau Ollama.");
});
