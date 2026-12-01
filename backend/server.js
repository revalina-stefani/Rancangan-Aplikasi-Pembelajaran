import dotenv from "dotenv";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";
import { checkLocalMathAnswer } from "./math.js";
import { configWarnings, getAiConfig } from "./ai.js";
import { handleChat, openingMessage } from "./tutorChat.js";

// .env selalu dibaca dari folder root proyek (bukan dari frontend).
dotenv.config({ path: fileURLToPath(new URL("../.env", import.meta.url)) });

const app = express();
const PORT = Number(process.env.PORT || 3001);
const aiConfig = getAiConfig();

// Di hosting (Render, dll.) permintaan lewat proxy; tanpa ini semua
// pengguna terhitung satu IP dan pembatas pesan berlaku bersama.
if (process.env.RENDER || process.env.TRUST_PROXY) {
  app.set("trust proxy", 1);
}

const allowedOrigins = (process.env.CORS_ORIGINS ||
  "http://localhost:5173,http://127.0.0.1:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "20kb" }));

// ==================================================
// PEMBATAS PERMINTAAN (melindungi kuota API key gratis)
// ==================================================

const RATE_WINDOW_MS = 60_000;
const RATE_MAX = Number(process.env.CHAT_RATE_LIMIT_PER_MINUTE || 15);
const rateBuckets = new Map();

function rateLimited(ip) {
  const now = Date.now();
  const bucket = rateBuckets.get(ip);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    if (rateBuckets.size > 5000) rateBuckets.clear();
    return false;
  }
  bucket.count += 1;
  return bucket.count > RATE_MAX;
}

// Landasan pedagogis (RMT + Cognitive Load) ada di ./rmt.js
// dan kunci per subtopik ada di ./lessonKeys.js.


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
  // Tidak pernah mengirim API key; hanya status konfigurasinya.
  res.json({
    status: "ok",
    service: "NalarKu AI",
    provider: aiConfig.enabled ? aiConfig.provider : "local",
    model: aiConfig.enabled ? aiConfig.model : "Tutor Matematika Lokal",
    mode: aiConfig.enabled ? "ai" : "offline"
  });
});


// ==================================================
// ASISTEN BELAJAR (RMT + COGNITIVE LOAD)
// ==================================================

app.get("/api/chat/start", (req, res) => {
  const opening = openingMessage(String(req.query.topicId || ""));
  if (!opening) {
    return res.status(404).json({ error: "Subtopik tidak dikenal." });
  }
  return res.json(opening);
});

app.post("/api/chat", async (req, res, next) => {
  if (rateLimited(req.ip || "unknown")) {
    return res.status(429).json({
      error: "Terlalu banyak pesan dalam satu menit. Istirahat sebentar, lalu coba lagi."
    });
  }
  try {
    const result = await handleChat(req.body, { aiConfig });
    return res.status(result.status).json(result.body);
  } catch (error) {
    return next(error);
  }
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
// TAMPILAN WEB (hasil "npm run build" di folder dist)
// --------------------------------------------------
// Satu server menyajikan aplikasi web + API, sehingga cukup
// satu alamat internet untuk dibuka di laptop maupun HP.
// ==================================================

const distDir = fileURLToPath(new URL("../dist", import.meta.url));
const hasWebBuild = existsSync(`${distDir}/index.html`);

if (hasWebBuild) {
  app.use(express.static(distDir, {
    setHeaders(res, filePath) {
      // service worker & manifest harus selalu versi terbaru
      if (/(sw\.js|manifest\.webmanifest)$/.test(filePath)) {
        res.setHeader("Cache-Control", "no-cache");
      } else if (/[\\/]assets[\\/]/.test(filePath)) {
        res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      }
    }
  }));

  // Rute aplikasi (mis. /topik/soal-cerita) dilayani index.html.
  app.use((req, res, next) => {
    if (req.method !== "GET" || !req.accepts("html")) return next();
    res.sendFile(`${distDir}/index.html`);
  });
}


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
  console.log(
    aiConfig.enabled
      ? `Asisten AI aktif: ${aiConfig.provider} · model ${aiConfig.model}`
      : "Asisten AI: tutor lokal (offline)"
  );
  console.log(
    hasWebBuild
      ? "Tampilan web disajikan dari folder dist."
      : "Folder dist belum ada: jalankan \"npm run build\" untuk menyajikan tampilan web."
  );
  for (const warning of configWarnings(aiConfig)) {
    console.warn(`Peringatan: ${warning}`);
  }
});
