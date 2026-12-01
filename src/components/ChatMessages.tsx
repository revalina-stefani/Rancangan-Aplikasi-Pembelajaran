import { useEffect, useRef } from 'react';
import { STR } from '../lib/strings';
import AkarMascot from './AkarMascot';
import type { ChatMessage } from '../lib/tutorApi';

interface Props {
  messages: ChatMessage[];
  loading: boolean;
}

function Avatar() {
  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white shadow ring-2 ring-violet-200">
      <AkarMascot size={32} />
    </span>
  );
}

export default function ChatMessages({ messages, loading }: Props) {
  const endRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'nearest' });
  }, [messages.length, loading]);

  return (
    <ul
      aria-live="polite"
      className="mt-4 max-h-[28rem] space-y-3 overflow-y-auto rounded-2xl bg-gradient-to-b from-violet-50 to-pink-50 p-3"
    >
      {messages.map((message, index) => {
        const mine = message.role === 'user';
        return (
          <li key={index} className={`flex items-end gap-2 ${mine ? 'justify-end' : 'justify-start'}`}>
            {!mine && <Avatar />}
            <p
              className={`max-w-[80%] whitespace-pre-line px-4 py-2.5 text-sm shadow-sm ${
                mine
                  ? 'rounded-2xl rounded-br-md bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white'
                  : 'rounded-2xl rounded-bl-md border-2 border-violet-200 bg-white'
              }`}
            >
              <span className="sr-only">{mine ? STR.tutor.you : STR.tutor.assistant}: </span>
              {message.content}
            </p>
          </li>
        );
      })}
      {loading && (
        <li className="flex items-end gap-2" role="status">
          <Avatar />
          <span className="rounded-2xl rounded-bl-md border-2 border-violet-200 bg-white px-4 py-2.5 text-sm text-muted">
            {STR.tutor.sending}
          </span>
        </li>
      )}
      <li ref={endRef} aria-hidden="true" />
    </ul>
  );
}
