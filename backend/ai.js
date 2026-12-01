// ==================================================
// KLIEN MODEL AI (format kompatibel OpenAI)
// --------------------------------------------------
// Bisa dipakai untuk:
//   - OpenRouter (model DeepSeek ber-akhiran ":free" bila tersedia)
//   - API resmi DeepSeek (https://api.deepseek.com, berbayar)
// API key HANYA dibaca dari variabel lingkungan backend (.env),
// tidak pernah dikirim ke frontend.
// ==================================================

const DEFAULT_BASE_URL = "https://openrouter.ai/api/v1";
// Per Desember 2026 OpenRouter tidak punya model DeepSeek gratis;
// default memakai model gratis lain. Ganti lewat DEEPSEEK_MODEL di .env.
const DEFAULT_MODEL = "google/gemma-4-31b-it:free";

export function getAiConfig(env = process.env) {
  const apiKey = String(env.DEEPSEEK_API_KEY || "").trim();
  const baseUrl = String(env.DEEPSEEK_BASE_URL || DEFAULT_BASE_URL)
    .trim()
    .replace(/\/+$/, "");
  const model = String(env.DEEPSEEK_MODEL || DEFAULT_MODEL).trim();

  return {
    apiKey,
    baseUrl,
    model,
    enabled: apiKey.length > 0,
    provider: baseUrl.includes("openrouter") ? "openrouter" : "deepseek",
  };
}

/** Peringatan konfigurasi yang sering keliru, tanpa menampilkan isi API key. */
export function configWarnings(config) {
  const warnings = [];
  if (!config.enabled) {
    warnings.push("DEEPSEEK_API_KEY kosong: asisten memakai tutor lokal (offline).");
  }
  if (config.provider === "openrouter" && !config.model.includes("/")) {
    warnings.push(
      `Model "${config.model}" tidak sesuai format OpenRouter. ` +
      'Gunakan format "deepseek/nama-model:free".'
    );
  }
  if (config.provider === "deepseek" && config.model.includes(":free")) {
    warnings.push("API resmi DeepSeek tidak memakai akhiran \":free\". Gunakan deepseek-chat.");
  }
  return warnings;
}

export class AiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = "AiError";
    this.status = status;
  }
}

export async function callChatModel(
  config,
  messages,
  { maxTokens = 500, temperature = 0.4, timeoutMs = 30000 } = {}
) {
  if (!config.enabled) throw new AiError("API key belum diatur.");

  let response;
  try {
    response = await fetch(`${config.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        messages,
        max_tokens: maxTokens,
        temperature,
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (error) {
    throw new AiError(`Gagal menghubungi layanan AI: ${error?.name || "network"}`);
  }

  if (!response.ok) {
    const detail = (await response.text().catch(() => "")).slice(0, 300);
    throw new AiError(`Layanan AI mengembalikan HTTP ${response.status}. ${detail}`, response.status);
  }

  const data = await response.json().catch(() => null);
  const content = data?.choices?.[0]?.message?.content;
  if (typeof content !== "string" || !content.trim()) {
    throw new AiError("Layanan AI mengirim jawaban kosong.");
  }
  return content;
}
