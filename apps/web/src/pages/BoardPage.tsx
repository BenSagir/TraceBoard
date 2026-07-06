import { useCallback, useEffect, useState } from 'react';
import { api, ApiError } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { CardModal } from '../components/CardModal';
import { Column } from '../components/Column';
import { MentionFeed } from '../components/MentionFeed';
import type { BoardDetail, MentionFeedItem } from '../types';

export function BoardPage() {
  const { user, logout } = useAuth();
  const [board, setBoard] = useState<BoardDetail | null>(null);
  const [mentions, setMentions] = useState<MentionFeedItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeCardId, setActiveCardId] = useState<string | null>(null);

  const loadBoard = useCallback(async () => {
    const boards = await api.listBoards();
    if (boards.length === 0) {
      throw new Error('No boards available for this user yet.');
    }
    const [detail, feed] = await Promise.all([api.getBoard(boards[0].id), api.getMentionFeed(boards[0].id)]);
    setBoard(detail);
    setMentions(feed);
  }, []);

  useEffect(() => {
    setLoading(true);
    loadBoard()
      .catch((err) => setError(err instanceof ApiError ? err.message : 'Failed to load board'))
      .finally(() => setLoading(false));
  }, [loadBoard]);

  const refresh = () => {
    loadBoard().catch((err) => setError(err instanceof ApiError ? err.message : 'Failed to refresh board'));
  };

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center text-slate-400">Loading board…</div>;
  }

  if (error || !board) {
    return (
      <div className="flex min-h-screen items-center justify-center text-red-600">{error ?? 'Board not found'}</div>
    );
  }

  const allColumns = board.columns.map((c) => ({ id: c.id, name: c.name }));

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
        <div>
          <h1 className="text-lg font-semibold text-slate-900">{board.name}</h1>
          <p className="text-sm text-slate-500">Signed in as {user?.name}</p>
        </div>
        <button
          onClick={logout}
          className="rounded-md border border-slate-200 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50"
        >
          Log out
        </button>
      </header>

      <div className="flex gap-6 p-6">
        <div className="flex flex-1 gap-4 overflow-x-auto">
          {board.columns.map((column) => (
            <Column
              key={column.id}
              column={column}
              allColumns={allColumns}
              onOpenCard={setActiveCardId}
              onRefresh={refresh}
            />
          ))}
        </div>

        <div className="w-80 shrink-0">
          <MentionFeed mentions={mentions ?? []} />
        </div>
      </div>

      {activeCardId && (
        <CardModal
          cardId={activeCardId}
          members={board.members}
          onClose={() => setActiveCardId(null)}
          onChanged={refresh}
        />
      )}
    </div>
  );
}
