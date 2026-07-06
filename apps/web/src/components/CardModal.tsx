import { useEffect, useState } from 'react';
import { api, ApiError } from '../api/client';
import type { CardDetail, Comment, Member } from '../types';
import { CommentComposer } from './CommentComposer';
import { CommentThread } from './CommentThread';

interface Props {
  cardId: string;
  members: Member[];
  onClose: () => void;
  onChanged: () => void;
}

export function CardModal({ cardId, members, onClose, onChanged }: Props) {
  const [card, setCard] = useState<CardDetail | null>(null);
  const [comments, setComments] = useState<Comment[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([api.getCard(cardId), api.listComments(cardId)])
      .then(([cardRes, commentsRes]) => {
        if (!active) return;
        setCard(cardRes);
        setTitle(cardRes.title);
        setDescription(cardRes.description);
        setComments(commentsRes);
      })
      .catch((err) => {
        if (active) setError(err instanceof ApiError ? err.message : 'Failed to load card');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [cardId]);

  const saveDetailsIfChanged = async () => {
    if (!card || (title === card.title && description === card.description)) return;
    setSaving(true);
    setError(null);
    try {
      const updated = await api.updateCard(card.id, { title, description });
      setCard(updated);
      onChanged();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to save changes');
    } finally {
      setSaving(false);
    }
  };

  const handleAssign = async (assigneeId: string) => {
    if (!card) return;
    setError(null);
    try {
      const updated = await api.updateCard(card.id, { assigneeId: assigneeId === '' ? null : assigneeId });
      setCard(updated);
      onChanged();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to update assignee');
    }
  };

  const handleCommentPosted = (comment: Comment) => {
    setComments((prev) => [...(prev ?? []), comment]);
    onChanged();
  };

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div
        className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Card details</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600" aria-label="Close">
            ✕
          </button>
        </div>

        {loading && <p className="text-sm text-slate-400">Loading…</p>}
        {!loading && !card && <p className="text-sm text-red-600">{error ?? 'Card not found'}</p>}

        {!loading && card && (
          <>
            <div className="mb-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium uppercase text-slate-500" htmlFor="card-title">
                  Title
                </label>
                <input
                  id="card-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  onBlur={saveDetailsIfChanged}
                  className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm font-medium focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium uppercase text-slate-500" htmlFor="card-description">
                  Description
                </label>
                <textarea
                  id="card-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  onBlur={saveDetailsIfChanged}
                  rows={3}
                  className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium uppercase text-slate-500" htmlFor="card-assignee">
                  Assignee
                </label>
                <select
                  id="card-assignee"
                  value={card.assignee?.id ?? ''}
                  onChange={(e) => handleAssign(e.target.value)}
                  className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                >
                  <option value="">Unassigned</option>
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>
              {saving && <p className="text-xs text-slate-400">Saving…</p>}
              {error && <p className="text-sm text-red-600">{error}</p>}
            </div>

            <hr className="my-4 border-slate-100" />

            <h3 className="mb-2 text-sm font-semibold text-slate-700">Comments</h3>
            <CommentThread comments={comments} members={members} />
            <CommentComposer cardId={card.id} members={members} onPosted={handleCommentPosted} />
          </>
        )}
      </div>
    </div>
  );
}
