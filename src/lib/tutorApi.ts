/**
 * Klien Asisten Belajar. Frontend hanya bicara ke backend sendiri (/api);
 * API key DeepSeek tidak pernah ada di kode frontend.
 */
export type RmtPhase = 1 | 2 | 3;
export type Difficulty = 'konsep' | 'prosedur' | 'konteks' | 'tidak-ada';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatRequest {
  topicId: string;
  messages: ChatMessage[];
  phase: RmtPhase;
  hintLevel: number;
  loadRating: number;
  turnsInPhase: number;
  solved: boolean;
  requestHint: boolean;
}

export interface ChatResponse {
  reply: string;
  phase: RmtPhase;
  hintLevel: number;
  solved: boolean;
  answerStatus: 'correct' | 'partial' | 'incorrect' | null;
  errorCode: 'M1' | 'M2' | 'M3' | null;
  difficulty: Difficulty;
  mode: 'ai' | 'offline';
  guarded: boolean;
}

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? '';

async function readJson(response: Response): Promise<Record<string, unknown>> {
  const data: unknown = await response.json().catch(() => null);
  if (!data || typeof data !== 'object') {
    throw new Error(`Asisten mengirim respons tidak valid (HTTP ${response.status}).`);
  }
  const record = data as Record<string, unknown>;
  if (!response.ok) {
    throw new Error(typeof record.error === 'string'
      ? record.error
      : `Asisten tidak dapat dihubungi (HTTP ${response.status}).`);
  }
  return record;
}

export async function fetchOpening(topicId: string): Promise<string> {
  const response = await fetch(`${apiBaseUrl}/api/chat/start?topicId=${encodeURIComponent(topicId)}`);
  const data = await readJson(response);
  if (typeof data.reply !== 'string') throw new Error('Pesan pembuka tidak valid.');
  return data.reply;
}

export async function sendChat(request: ChatRequest): Promise<ChatResponse> {
  const response = await fetch(`${apiBaseUrl}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });
  const data = await readJson(response);
  if (typeof data.reply !== 'string' || ![1, 2, 3].includes(Number(data.phase))) {
    throw new Error('Tanggapan asisten tidak dapat dibaca. Coba lagi.');
  }
  return data as unknown as ChatResponse;
}
