import type { Member } from '../types';

interface Props {
  text: string;
  members: Member[];
}

const MENTION_PATTERN = /(?<=^|\s)@([a-zA-Z0-9_]+)/g;

export function MentionText({ text, members }: Props) {
  const usernames = new Set(members.map((m) => m.username.toLowerCase()));

  const parts: { text: string; isMention: boolean }[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(MENTION_PATTERN)) {
    const index = match.index ?? 0;
    if (index > lastIndex) {
      parts.push({ text: text.slice(lastIndex, index), isMention: false });
    }
    const token = match[1];
    parts.push({ text: `@${token}`, isMention: usernames.has(token.toLowerCase()) });
    lastIndex = index + match[0].length;
  }
  if (lastIndex < text.length) {
    parts.push({ text: text.slice(lastIndex), isMention: false });
  }

  return (
    <>
      {parts.map((part, i) =>
        part.isMention ? (
          <span key={i} className="rounded bg-indigo-100 px-1 font-medium text-indigo-700">
            {part.text}
          </span>
        ) : (
          <span key={i}>{part.text}</span>
        ),
      )}
    </>
  );
}
