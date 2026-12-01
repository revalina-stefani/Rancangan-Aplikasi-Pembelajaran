import { describe, expect, it, vi } from "vitest";
import { getAiConfig } from "./ai.js";
import { LESSON_KEYS } from "./lessonKeys.js";
import { checkLocalMathAnswer } from "./math.js";
import { buildSystemPrompt } from "./rmt.js";
import {
  decideState,
  detectLeak,
  handleChat,
  parseModelReply,
  validateChatRequest,
} from "./tutorChat.js";

const silentLog = { warn: () => {} };
const offline = { aiConfig: getAiConfig({}), log: silentLog };
const online = getAiConfig({ DEEPSEEK_API_KEY: "test-key" });

function request(overrides = {}) {
  return {
    topicId: "menyederhanakan-akar",
    messages: [{ role: "user", content: "aku bingung" }],
    phase: 2,
    hintLevel: 0,
    ...overrides,
  };
}

describe("kunci subtopik", () => {
  it("setiap kunci punya soal yang bisa dinilai pemeriksa lokal (kecuali soal konsep)", () => {
    const solutions = {
      "kuadrat-dan-akar": "12",
      "sifat-dasar-bentuk-akar": "√9 × √5",
      "faktor-kuadrat-sempurna": "16",
      "menyederhanakan-akar": "4√3",
      "soal-cerita": "4√3 m",
    };
    for (const [id, answer] of Object.entries(solutions)) {
      expect(checkLocalMathAnswer(LESSON_KEYS[id].question, answer)?.status, id).toBe("correct");
    }
  });

  it("petunjuk bawaan tidak pernah membocorkan jawaban akhir", () => {
    for (const key of Object.values(LESSON_KEYS)) {
      for (const text of [...key.hints, ...key.activation]) {
        expect(detectLeak(text, key), text).toBe(false);
      }
    }
  });
});

describe("validateChatRequest", () => {
  it("menolak subtopik tidak dikenal dan pesan terakhir bukan dari siswa", () => {
    expect(validateChatRequest(request({ topicId: "x" })).ok).toBe(false);
    expect(validateChatRequest(request({
      messages: [{ role: "assistant", content: "Halo" }],
    })).ok).toBe(false);
  });

  it("membatasi nilai fase dan tingkat bantuan", () => {
    const { value } = validateChatRequest(request({ phase: 9, hintLevel: -3 }));
    expect(value.phase).toBe(3);
    expect(value.hintLevel).toBe(0);
  });
});

describe("decideState (keputusan RMT dan tangga bantuan)", () => {
  const key = LESSON_KEYS["menyederhanakan-akar"];
  const input = (content, extra = {}) =>
    validateChatRequest(request({ messages: [{ role: "user", content }], ...extra })).value;

  it("jawaban M1 menaikkan tingkat bantuan", () => {
    const state = decideState(input("2√12"), key);
    expect(state.localCheck.errorCode).toBe("M1");
    expect(state.hintLevel).toBe(1);
  });

  it("jawaban benar langsung ke fase 3", () => {
    const state = decideState(input("4√3", { phase: 1 }), key);
    expect(state.solved).toBe(true);
    expect(state.phase).toBe(3);
  });

  it("jawaban pemanasan pada fase 1 tidak dinilai sebagai jawaban soal", () => {
    const state = decideState(input("2√12", { phase: 1 }), key);
    expect(state.localCheck).toBeNull();
    expect(state.phase).toBe(1);
  });

  it("beban berat pada fase 2 memberi minimal petunjuk arah", () => {
    expect(decideState(input("hmm", { loadRating: 5 }), key).hintLevel).toBe(1);
  });
});

describe("parseModelReply", () => {
  it("membaca JSON, termasuk yang dibungkus blok kode", () => {
    const parsed = parseModelReply('```json\n{"reply":"Coba cari faktornya.","difficulty":"prosedur","phaseComplete":false}\n```');
    expect(parsed).toEqual({ reply: "Coba cari faktornya.", difficulty: "prosedur", phaseComplete: false });
  });

  it("menerima teks biasa jika model tidak mengirim JSON", () => {
    expect(parseModelReply("Apa yang diketahui?").reply).toBe("Apa yang diketahui?");
  });
});

describe("handleChat", () => {
  it("tetap membimbing tanpa API key (tutor lokal)", async () => {
    const result = await handleChat(request({ requestHint: true }), offline);
    expect(result.status).toBe(200);
    expect(result.body.mode).toBe("offline");
    expect(result.body.hintLevel).toBe(1);
    expect(result.body.reply).toBe(LESSON_KEYS["menyederhanakan-akar"].hints[0]);
  });

  it("mengganti balasan AI yang membocorkan jawaban akhir", async () => {
    const callModel = vi.fn().mockResolvedValue('{"reply":"Jawabannya 4√3.","difficulty":"prosedur","phaseComplete":false}');
    const result = await handleChat(request(), { aiConfig: online, callModel, log: silentLog });
    expect(result.body.guarded).toBe(true);
    expect(result.body.reply).not.toMatch(/4\s*√\s*3/);
  });

  it("memakai balasan AI dan pindah ke fase 2 saat pemanasan tercapai", async () => {
    const callModel = vi.fn().mockResolvedValue('{"reply":"Bagus! Ayo mulai soalnya.","difficulty":"tidak-ada","phaseComplete":true}');
    const result = await handleChat(request({ phase: 1 }), { aiConfig: online, callModel, log: silentLog });
    expect(result.body).toMatchObject({ mode: "ai", phase: 2, reply: "Bagus! Ayo mulai soalnya." });
  });

  it("kembali ke tutor lokal jika layanan AI gagal", async () => {
    const callModel = vi.fn().mockRejectedValue(new Error("HTTP 429"));
    const result = await handleChat(request({ requestHint: true }), { aiConfig: online, callModel, log: silentLog });
    expect(result.body.mode).toBe("offline");
  });
});

describe("buildSystemPrompt", () => {
  it("memuat fase RMT, tingkat bantuan, dan aturan beban kognitif", () => {
    const prompt = buildSystemPrompt({
      key: LESSON_KEYS["soal-cerita"],
      phase: 2,
      hintLevel: 3,
      loadRating: 5,
      solved: false,
      localCheck: null,
    });
    expect(prompt).toContain("Pembelajaran Konten sebagai Proses");
    expect(prompt).toContain("Contoh serupa");
    expect(prompt).toContain("BERAT");
    expect(prompt).toContain("Beban ekstrinsik");
    expect(prompt).not.toContain("SOAL TRANSFER");
  });
});
