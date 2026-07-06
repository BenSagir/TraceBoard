import { useMemo, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { api, ApiError } from '../api/client';
import type { Comment, Member } from '../types';

interface Props {
  cardId: string;
  members: Member[];
  onPosted: (comment: Comment) => void;
}

const ACTIVE_MENTION_PATTERN = /(?:^|\s)@([a-zA-Z0-9_]*)$/;

export function CommentComposer({ cardId, members, onPosted }: Props) {
  const [body, setBody] = useState('');
  const [cursor, setCursor] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const activeQuery = useMemo(() => {
    const before = body.slice(0, cursor);
    const match = before.match(ACTIVE_MENTION_PATTERN);
    return match ? match[1] : null;
  }, [body, cursor]);

  const suggestions = useMemo(() => {
    if (activeQuery === null) return [];
    return members.filter((m) => m.username.toLowerCase().startsWith(activeQuery.toLowerCase()));
  }, [activeQuery, members]);

  const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setBody(e.target.value);
    setCursor(e.target.selectionStart ?? e.target.value.length);
  };

  const selectSuggestion = (username: string) => {
    const before = body.slice(0, cursor);
    const after = body.slice(cursor);
    const before_replaced = before.replace(ACTIVE_MENTION_PATTERN, (whole) => {
      const leading = whole.startsWith('@') ? '' : whole[0];
      return `${leading}@${username} `;
    });
    setBody(before_replaced + after);
    setError(null);
    requestAnimationFrame(() => {
      const pos = before_replaced.length;
      textareaRef.current?.focus();
      textareaRef.current?.setSelectionRange(pos, pos);
      setCursor(pos);
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      const comment = await api.createComment(cardId, body.trim());
      onPosted(comment);
      setBody('');
      setCursor(0);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to post comment');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative">
      <textarea
        ref={textareaRef}
        value={body}
        onChange={handleChange}
        onKeyUp={(e) => setCursor(e.currentTarget.selectionStart ?? 0)}
        onClick={(e) => setCursor(e.currentTarget.selectionStart ?? 0)}
        rows={2}
        placeholder="Write a comment… use @ to mention someone on this board"
        className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
      />

      {suggestions.length > 0 && (
        <ul className="absolute bottom-full left-0 z-10 mb-1 w-56 rounded-md border border-slate-200 bg-white shadow-md">
          {suggestions.map((m) => (
            <li key={m.id}>
              <button
                type="button"
                onClick={() => selectSuggestion(m.username)}
                className="block w-full px-3 py-1.5 text-left text-sm hover:bg-indigo-50"
              >
                <span className="font-medium">@{m.username}</span>
                <span className="ml-1 text-slate-400">{m.name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}

      <div className="mt-2 flex justify-end">
        <button
          type="submit"
          disabled={submitting || !body.trim()}
          className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
        >
          {submitting ? 'Posting…' : 'Post comment'}
        </button>
      </div>
    </form>
  );
}
