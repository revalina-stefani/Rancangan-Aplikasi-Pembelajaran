/**
 * Mode "standalone": aplikasi berjalan tanpa server (mis. dibagikan sebagai
 * satu halaman web). Permintaan ke /api dijawab langsung di browser memakai
 * tutor lokal yang sama dengan backend (fase RMT, tangga bantuan, M1–M3).
 * Tidak ada API key dan tidak ada panggilan AI di mode ini.
 * Hanya dimuat pada build `--mode standalone` (lihat main.tsx).
 */
import { checkLocalMathAnswer } from '../../backend/math.js';
import { handleChat, openingMessage } from '../../backend/tutorChat.js';

const OFFLINE_AI = { enabled: false };
const quietLog = { warn: () => undefined };

const GENERIC = {
  feedback: {
    1: 'Coba perhatikan kembali informasi yang diketahui pada soal.',
    2: 'Periksa langkah perhitungan dan sifat matematika yang kamu gunakan.',
    3: 'Periksa kembali perhitunganmu dan bandingkan dengan contoh serupa.',
  },
  hint: {
    1: 'Mulailah dengan menentukan apa yang diketahui dan apa yang ditanyakan.',
    2: 'Untuk bentuk akar, carilah faktor kuadrat sempurna.',
    3: 'Ingat sifat √(a × b) = √a × √b, jika a dan b tidak negatif.',
  },
  nextStep: {
    1: 'Tuliskan langkah pertama penyelesaian soal.',
    2: 'Coba kerjakan kembali menggunakan sifat matematika yang sesuai.',
    3: 'Sederhanakan hasil perhitunganmu dan periksa kembali.',
  },
} as const;

function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function parseBody(init?: RequestInit): Record<string, unknown> {
  try {
    const data: unknown = JSON.parse(String(init?.body ?? '{}'));
    return data && typeof data === 'object' ? (data as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

function checkPractice(body: Record<string, unknown>): Response {
  const question = typeof body.question === 'string' ? body.question : '';
  const answer = String(body.studentAnswer ?? '').slice(0, 1000);
  if (!question || !answer.trim()) return json(400, { error: 'Soal dan jawaban siswa wajib diisi.' });

  const local = checkLocalMathAnswer(question, answer);
  if (local) return json(200, local);

  const level = Math.min(3, Math.max(1, Math.floor(Number(body.hintLevel) || 1))) as 1 | 2 | 3;
  return json(200, {
    status: 'partial',
    errorCode: null,
    mode: 'local',
    feedback: GENERIC.feedback[level],
    hint: GENERIC.hint[level],
    nextStep: GENERIC.nextStep[level],
    encouragement: 'Tidak apa-apa jika belum tepat. Coba lagi secara bertahap.',
  });
}

async function route(url: URL, init?: RequestInit): Promise<Response> {
  const method = (init?.method ?? 'GET').toUpperCase();

  if (method === 'GET' && url.pathname === '/api/health') {
    return json(200, { status: 'ok', provider: 'local', mode: 'offline' });
  }
  if (method === 'GET' && url.pathname === '/api/chat/start') {
    const opening = openingMessage(url.searchParams.get('topicId') ?? '');
    return opening ? json(200, opening) : json(404, { error: 'Subtopik tidak dikenal.' });
  }
  if (method === 'POST' && url.pathname === '/api/chat') {
    const result = await handleChat(parseBody(init), { aiConfig: OFFLINE_AI, log: quietLog });
    return json(result.status, result.body);
  }
  if (method === 'POST' && url.pathname === '/api/tutor') {
    return checkPractice(parseBody(init));
  }
  return json(404, { error: 'Rute API tidak ditemukan.' });
}

export function installStandaloneApi() {
  const originalFetch = window.fetch.bind(window);
  window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
    const href = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    const url = new URL(href, window.location.href);
    if (url.origin === window.location.origin && url.pathname.startsWith('/api/')) {
      return route(url, init);
    }
    return originalFetch(input, init);
  };
}
