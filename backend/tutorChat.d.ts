/** Tipe untuk tutorChat.js (dipakai ulang oleh frontend mode standalone). */
export function openingMessage(topicId: string): { reply: string; phase: number; hintLevel: number } | null;

export function handleChat(
  body: unknown,
  deps: { aiConfig: { enabled: boolean }; log?: { warn: (message: string) => void } },
): Promise<{ status: number; body: unknown }>;
