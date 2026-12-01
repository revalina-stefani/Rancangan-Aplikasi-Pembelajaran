// ==================================================
// ASISTEN BELAJAR (chatbot pedagogis)
// --------------------------------------------------
// Alur setiap pesan siswa:
//  1. Validasi permintaan.
//  2. Pemeriksa matematika lokal menilai pesan terakhir (fakta pasti).
//  3. Aplikasi (bukan AI) memutuskan fase RMT dan tingkat bantuan.
//  4. AI (DeepSeek) merangkai kalimat bimbingan sesuai fase & bantuan.
//  5. Penjaga jawaban: jika AI membocorkan jawaban akhir, balasan
//     diganti petunjuk lokal.
//  6. Jika AI tidak tersedia, tutor lokal tetap membimbing.
// ==================================================

import { callChatModel } from "./ai.js";
import { findLessonKey } from "./lessonKeys.js";
import { checkLocalMathAnswer } from "./math.js";
import { buildSystemPrompt, MAX_HINT_LEVEL } from "./rmt.js";

const MAX_HISTORY = 12;
const MAX_MESSAGE_LENGTH = 800;
const MAX_REPLY_LENGTH = 700;
const PHASE1_MAX_TURNS = 3;
const DIFFICULTIES = ["konsep", "prosedur", "konteks", "tidak-ada"];

function toInt(value, min, max, fallback) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, Math.floor(number)));
}

export function validateChatRequest(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, error: "Format permintaan tidak valid." };
  }
  if (typeof body.topicId !== "string" || !findLessonKey(body.topicId)) {
    return { ok: false, error: "Subtopik tidak dikenal." };
  }
  if (!Array.isArray(body.messages) || body.messages.length === 0) {
    return { ok: false, error: "Pesan wajib diisi." };
  }

  const messages = body.messages
    .slice(-MAX_HISTORY)
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .map((m) => ({ role: m.role, content: m.content.trim().slice(0, MAX_MESSAGE_LENGTH) }))
    .filter((m) => m.content);

  const last = messages[messages.length - 1];
  if (!last || last.role !== "user") {
    return { ok: false, error: "Pesan terakhir harus dari siswa." };
  }

  return {
    ok: true,
    value: {
      topicId: body.topicId,
      messages,
      phase: toInt(body.phase, 1, 3, 1),
      hintLevel: toInt(body.hintLevel, 0, MAX_HINT_LEVEL, 0),
      loadRating: toInt(body.loadRating, 0, 5, 0),
      turnsInPhase: toInt(body.turnsInPhase, 0, 100, 0),
      solved: body.solved === true,
      requestHint: body.requestHint === true,
    },
  };
}

function runLocalCheck(question, answer) {
  try {
    return checkLocalMathAnswer(question, answer);
  } catch {
    return null;
  }
}

/** Keputusan pedagogis dibuat oleh aplikasi, bukan oleh AI. */
export function decideState(input, key) {
  const lastUser = input.messages[input.messages.length - 1].content;
  let { phase, hintLevel, solved } = input;
  let justSolved = false;

  let localCheck = solved ? null : runLocalCheck(key.question, lastUser);
  // Pada fase 1 siswa menjawab pertanyaan pemanasan, bukan soal latihan.
  // Hanya jawaban soal yang sudah benar yang diperhitungkan (siswa mahir
  // langsung ke fase 3 — menghindari expertise reversal).
  if (phase === 1 && localCheck?.status !== "correct") localCheck = null;

  if (localCheck?.status === "correct") {
    solved = true;
    justSolved = true;
    phase = 3;
  } else if (localCheck) {
    // Jawaban belum tepat: naik satu tingkat bantuan (tanpa batas percobaan).
    phase = Math.max(phase, 2);
    hintLevel = Math.min(MAX_HINT_LEVEL, hintLevel + 1);
  } else if (input.requestHint && !solved) {
    phase = Math.max(phase, 2);
    hintLevel = Math.min(MAX_HINT_LEVEL, hintLevel + 1);
  }

  // Beban berat dilaporkan pada fase 2: minimal diberi arah.
  if (phase === 2 && input.loadRating >= 4 && hintLevel === 0) hintLevel = 1;

  return { phase, hintLevel, solved, justSolved, localCheck };
}

export function detectLeak(text, key) {
  return key.leaks.some((pattern) => pattern.test(text));
}

export function parseModelReply(raw) {
  const cleaned = String(raw)
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .replace(/```(?:json)?/gi, "")
    .trim();

  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end <= start) {
    return { reply: cleaned.slice(0, MAX_REPLY_LENGTH), difficulty: null, phaseComplete: false };
  }

  try {
    const data = JSON.parse(cleaned.slice(start, end + 1));
    const reply = typeof data.reply === "string" ? data.reply.trim().slice(0, MAX_REPLY_LENGTH) : "";
    return {
      reply,
      difficulty: DIFFICULTIES.includes(data.difficulty) ? data.difficulty : null,
      phaseComplete: data.phaseComplete === true,
    };
  } catch {
    return { reply: "", difficulty: null, phaseComplete: false };
  }
}

export function offlineReply(key, state, input) {
  const hint = (level) => key.hints[Math.max(1, level) - 1];

  if (state.justSolved) {
    return `Tepat! ${state.localCheck.feedback} Sekarang jelaskan dengan kata-katamu: mengapa langkah kuncimu tepat? Setelah itu coba soal ini: ${key.transfer.question}`;
  }
  if (state.solved) {
    return `Coba kerjakan soal ini dan tuliskan langkahmu satu per satu: ${key.transfer.question} Bandingkan dengan langkah yang kamu pakai pada soal latihan.`;
  }
  if (state.localCheck) {
    return `${state.localCheck.feedback} ${hint(state.hintLevel)}`;
  }
  if (state.phase === 1) {
    return key.activation[Math.min(input.turnsInPhase + 1, key.activation.length - 1)];
  }
  if (state.hintLevel === 0) {
    return "Mari mulai dari langkah Pahami: apa yang diketahui dan apa yang ditanyakan pada soal? Lalu tuliskan langkah pertamamu.";
  }
  return hint(state.hintLevel);
}

function difficultyFromCheck(localCheck) {
  return localCheck?.errorCode ? "prosedur" : null;
}

export function openingMessage(topicId) {
  const key = findLessonKey(topicId);
  if (!key) return null;
  return {
    reply: `Halo! Aku Si Akar, asisten belajarmu. Aku tidak akan langsung memberi jawaban, tapi menemanimu berpikir langkah demi langkah. Kita pemanasan dulu ya. ${key.activation[0]}`,
    phase: 1,
    hintLevel: 0,
  };
}

export async function handleChat(body, { aiConfig, callModel = callChatModel, log = console }) {
  const parsed = validateChatRequest(body);
  if (!parsed.ok) return { status: 400, body: { error: parsed.error } };

  const input = parsed.value;
  const key = findLessonKey(input.topicId);
  const state = decideState(input, key);

  let reply = "";
  let difficulty = difficultyFromCheck(state.localCheck);
  let phaseComplete = false;
  let mode = "offline";
  let guarded = false;

  if (aiConfig.enabled) {
    try {
      const system = buildSystemPrompt({ key, ...state, loadRating: input.loadRating });
      const raw = await callModel(aiConfig, [{ role: "system", content: system }, ...input.messages]);
      const result = parseModelReply(raw);
      if (result.reply) {
        reply = result.reply;
        difficulty = result.difficulty ?? difficulty;
        phaseComplete = result.phaseComplete;
        mode = "ai";
      }
    } catch (error) {
      log.warn(`Asisten AI tidak tersedia, memakai tutor lokal. ${error.message}`);
    }
  }

  if (reply && !state.solved && detectLeak(reply, key)) {
    log.warn("Balasan AI memuat jawaban akhir; diganti petunjuk lokal.");
    reply = "";
    guarded = true;
  }
  const turnsUsed = input.turnsInPhase + 1;
  const nextPhase = state.phase === 1 && (phaseComplete || turnsUsed >= PHASE1_MAX_TURNS)
    ? 2
    : state.phase;

  if (!reply) {
    reply = state.phase === 1 && nextPhase === 2
      ? "Pemanasan selesai, bagus! Sekarang kita kerjakan soal latihannya. Langkah Pahami: apa yang diketahui dan apa yang ditanyakan?"
      : offlineReply(key, state, input);
  }

  return {
    status: 200,
    body: {
      reply,
      phase: nextPhase,
      hintLevel: state.hintLevel,
      solved: state.solved,
      answerStatus: state.localCheck?.status ?? null,
      errorCode: state.localCheck?.errorCode ?? null,
      difficulty: difficulty ?? "tidak-ada",
      mode,
      guarded,
    },
  };
}
