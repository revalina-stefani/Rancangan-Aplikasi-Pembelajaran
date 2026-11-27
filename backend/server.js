
import "dotenv/config";
import express from "express";
import cors from "cors";
import { checkLocalMathAnswer } from "./math.js";

const app = express();
const PORT = Number(process.env.PORT || 3001);
const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY;
const MODEL = DEEPSEEK_API_KEY
  ? process.env.DEEPSEEK_MODEL || "deepseek-chat"
  : process.env.OLLAMA_MODEL || "qwen2.5:3b";
const OLLAMA_URL = process.env.OLLAMA_URL || "http://127.0.0.1:11434/api/chat";
const allowedOrigins = (process.env.CORS_ORIGINS ||
  "http://localhost:5173,http://127.0.0.1:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "20kb" }));

const pedagogy = `
Anda adalah tutor matematika NalarKu untuk siswa SMP kelas VIII.
Materi: Bentuk Akar.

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
8. Untuk soal cerita, hubungkan konteks nyata, model atau representasi siswa,
   dan bentuk matematika formal. Jangan mengarang tahapan khusus RMT.
`;
async function askAI(messages) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45000);
  try {
    const response = await fetch(
      DEEPSEEK_API_KEY ? "https://api.deepseek.com/chat/completions" : OLLAMA_URL,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(DEEPSEEK_API_KEY
            ? { Authorization: `Bearer ${DEEPSEEK_API_KEY}` }
            : {}),
        },
        body: JSON.stringify(DEEPSEEK_API_KEY
          ? {
            model: MODEL,
            messages,
            response_format: { type: "json_object" },
            temperature: 0.3,
          }
          : {
            model: MODEL,
            messages,
            stream: false,
            format: "json",
            options: { temperature: 0.3 },
          }),
        signal: controller.signal,
      }
    );

    if (!response.ok) {
      throw new Error(
        `${DEEPSEEK_API_KEY ? "DeepSeek" : "Ollama"} memberikan status ${response.status}`
      );
    }

    const data = await response.json();
    const content = DEEPSEEK_API_KEY
      ? data.choices?.[0]?.message?.content
      : data.message?.content;
    if (typeof content !== "string" || !content.trim()) {
      throw new Error("AI tidak memberikan jawaban.");
    }
    return JSON.parse(content);
  } finally {
    clearTimeout(timeout);
  }
}

function tutorResponseIsValid(result) {
  return result &&
    ["correct", "partial", "incorrect"].includes(result.status) &&
    ["feedback", "hint", "nextStep", "encouragement"].every(
      (key) => typeof result[key] === "string" && result[key].trim()
    );
}

function offlineTutorResponse() {
  return {
    status: "unavailable",
    errorCode: null,
    mode: "offline",
    feedback: "Tutor AI sedang tidak tersedia. Jawaban ini belum dinilai benar atau salah.",
    hint: "Periksa kembali informasi pada soal dan sifat bentuk akar yang kamu gunakan.",
    nextStep: "Coba kirim jawaban lagi saat tutor AI sudah terhubung. Pemeriksa lokal tetap aktif untuk soal yang didukung.",
    encouragement: "Progres belajarmu tetap aman. Kamu bisa melanjutkan saat tutor tersedia."
  };
}

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "NalarKu AI",
    provider: DEEPSEEK_API_KEY ? "deepseek" : "ollama",
    model: MODEL
  });
});

// Membuat soal latihan otomatis
app.post("/api/generate-question", async (req, res) => {
  try {
    const {
      topic = "Bentuk Akar",
      difficulty = "mudah",
      context = "personal"
    } = req.body;

    const result = await askAI([
      {
        role: "system",
        content: pedagogy + `
Buat SATU soal latihan matematika SMP kelas VIII.
Soal harus jelas, memiliki jawaban matematis yang pasti,
dan sesuai materi Bentuk Akar.
Jangan tampilkan jawaban atau pembahasan.
`
      },
      {
        role: "user",
        content: `Topik: ${topic}
Tingkat: ${difficulty}
Konteks: ${context}

Balas dalam JSON:
{
 "question": "teks soal",
 "topic": "topik",
 "difficulty": "tingkat",
 "literacyStep": "tahap literasi",
 "scaffold": ["pertanyaan pemandu pertama", "pertanyaan pemandu kedua"]
}`
      }
    ]);

    if (typeof result.question !== "string" || !result.question.trim()) {
      throw new Error("Format soal dari AI tidak valid.");
    }
    res.json(result);
  } catch (error) {
    console.error("Generate question:", error);
    res.status(500).json({
      error: "Gagal membuat soal. Pastikan Ollama sedang berjalan."
    });
  }
});

// Memeriksa jawaban dan memberi petunjuk
app.post("/api/tutor", async (req, res) => {
  const body = req.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({ error: "Format permintaan tutor tidak valid." });
  }

  const {
    question,
    studentAnswer,
    hintLevel = 1,
    topic = "Bentuk Akar",
    previousFeedback = ""
  } = body;

  if (typeof question !== "string" || question.length > 2000 ||
      studentAnswer === undefined ||
      studentAnswer === null || String(studentAnswer).trim() === "") {
    return res.status(400).json({
      error: "Soal dan jawaban siswa wajib diisi."
    });
  }

  const parsedLevel = Number(hintLevel);
  if (!Number.isFinite(parsedLevel)) {
    return res.status(400).json({ error: "Tingkat petunjuk tidak valid." });
  }
  const level = Math.min(3, Math.max(1, Math.floor(parsedLevel)));
  const answerText = String(studentAnswer).slice(0, 1000);
  let mathCheck;
  try {
    mathCheck = checkLocalMathAnswer(question, answerText);
  } catch (error) {
    console.error("Pemeriksa matematika lokal:", error);
    return res.status(500).json({
      error: "Pemeriksa matematika lokal gagal memproses jawaban."
    });
  }

  if (mathCheck) return res.status(200).json(mathCheck);

  try {
    const result = await askAI([
      {
        role: "system",
        content: pedagogy + `
Periksa jawaban siswa secara matematis.
Jangan membocorkan jawaban akhir.

Tingkat petunjuk:
1. Arah: arahkan cara berpikir.
2. Langkah: berikan satu langkah berikutnya.
3. Contoh: berikan contoh berbeda yang serupa.

Status:
correct = benar dan sudah sederhana.
partial = sebagian benar.
incorrect = belum benar.

Balas JSON:
{
 "status": "correct|partial|incorrect",
 "errorCode": "M1|M2|M3|null",
 "feedback": "umpan balik singkat",
 "hint": "petunjuk sesuai tingkat",
 "nextStep": "langkah yang perlu dikerjakan siswa",
 "encouragement": "kalimat penyemangat"
}

Jika jawaban salah, jangan memberikan jawaban akhir.
Jika jawaban benar, berikan apresiasi singkat.
`
      },
      {
        role: "user",
        content: `Topik: ${String(topic || "Bentuk Akar").slice(0, 100)}
Soal: ${question}
Jawaban siswa: ${answerText}
Tingkat petunjuk: ${level}
Umpan balik sebelumnya: ${String(previousFeedback || "").slice(0, 500)}`
      }
    ]);

    if (!tutorResponseIsValid(result)) {
      throw new Error("Format tanggapan tutor dari AI tidak valid.");
    }
    if (!["M1", "M2", "M3", null].includes(result.errorCode)) {
      result.errorCode = null;
    }
    res.json(result);
  } catch (error) {
    console.error("Tutor:", error);
    res.json(offlineTutorResponse());
  }
});

app.use("/api", (_req, res) => {
  res.status(404).json({ error: "Rute API tidak ditemukan." });
});

app.use((error, _req, res, next) => {
  if (res.headersSent) return next(error);
  if (error?.type === "entity.too.large") {
    return res.status(413).json({ error: "Ukuran permintaan terlalu besar." });
  }
  if (error instanceof SyntaxError && "body" in error) {
    return res.status(400).json({ error: "Format JSON tidak valid." });
  }
  console.error("Permintaan backend:", error);
  return res.status(500).json({ error: "Terjadi kesalahan pada server." });
});

app.listen(PORT, () => {
  console.log(`NalarKu AI berjalan di http://localhost:${PORT}`);
  console.log(`Model aktif: ${MODEL}`);
  console.log(DEEPSEEK_API_KEY ? "Penyedia AI: DeepSeek" : `Ollama: ${OLLAMA_URL}`);
});
