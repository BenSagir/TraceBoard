import { useState } from 'react';
import type { FormEvent } from 'react';
import { api, ApiError } from '../api/client';
import type { ColumnData } from '../types';
import { CardItem } from './CardItem';

interface Props {
  column: ColumnData;
  allColumns: { id: string; name: string }[];
  onOpenCard: (cardId: string) => void;
  onRefresh: () => void;
}

export function Column({ column, allColumns, onOpenCard, onRefresh }: Props) {
  const [title, setTitle] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      await api.createCard({ columnId: column.id, title: title.trim() });
      setTitle('');
      onRefresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to create card');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex w-72 shrink-0 flex-col rounded-lg bg-slate-100 p-3">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-700">{column.name}</h2>
        <span className="text-xs text-slate-400">{column.cards.length}</span>
      </div>

      <div className="flex flex-col gap-2">
        {column.cards.map((card) => (
          <CardItem key={card.id} card={card} allColumns={allColumns} onOpen={() => onOpenCard(card.id)} onRefresh={onRefresh} />
        ))}
      </div>

      <form onSubmit={handleAdd} className="mt-3 flex flex-col gap-1">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a card…"
          className="rounded-md border border-slate-200 bg-white px-2 py-1.5 text-sm focus:border-indigo-500 focus:outline-none"
        />
        {error && <p className="text-xs text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={submitting || !title.trim()}
          className="self-start rounded-md px-2 py-1 text-xs font-medium text-indigo-600 hover:bg-indigo-50 disabled:opacity-50"
        >
          + Add card
        </button>
      </form>
    </div>
  );
}
