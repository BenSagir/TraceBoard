import { useState } from 'react';
import type { ChangeEvent } from 'react';
import { api, ApiError } from '../api/client';
import type { CardSummary } from '../types';

interface Props {
  card: CardSummary;
  allColumns: { id: string; name: string }[];
  onOpen: () => void;
  onRefresh: () => void;
}

export function CardItem({ card, allColumns, onOpen, onRefresh }: Props) {
  const [moving, setMoving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleMove = async (e: ChangeEvent<HTMLSelectElement>) => {
    const columnId = e.target.value;
    if (columnId === card.columnId) return;
    setMoving(true);
    setError(null);
    try {
      await api.updateCard(card.id, { columnId });
      onRefresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to move card');
    } finally {
      setMoving(false);
    }
  };

  return (
    <div className="rounded-md border border-slate-200 bg-white p-3 shadow-sm">
      <button
        onClick={onOpen}
        className="block w-full text-left text-sm font-medium text-slate-800 hover:text-indigo-600"
      >
        {card.title}
      </button>

      <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
        <span>{card.assignee ? card.assignee.name : 'Unassigned'}</span>
        {card.commentCount > 0 && (
          <span>
            {card.commentCount} comment{card.commentCount === 1 ? '' : 's'}
          </span>
        )}
      </div>

      <select
        value={card.columnId}
        onChange={handleMove}
        disabled={moving}
        className="mt-2 w-full rounded border border-slate-200 bg-slate-50 px-1.5 py-1 text-xs text-slate-600"
      >
        {allColumns.map((col) => (
          <option key={col.id} value={col.id}>
            Move to {col.name}
          </option>
        ))}
      </select>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
