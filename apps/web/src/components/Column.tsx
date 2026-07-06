import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { api, ApiError } from '../api/client';
import type { ColumnTheme } from '../columnThemes';
import type { ColumnData } from '../types';
import { CardItem } from './CardItem';

interface Props {
  column: ColumnData;
  theme: ColumnTheme;
  onOpenCard: (cardId: string) => void;
  onRefresh: () => void;
}

export function Column({ column, theme, onOpenCard, onRefresh }: Props) {
  const [title, setTitle] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const { setNodeRef, isOver } = useDroppable({ id: column.id });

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
    <div
      ref={setNodeRef}
      className={`flex w-72 shrink-0 flex-col rounded-lg border p-3 transition-shadow ${theme.bg} ${theme.border} ${
        isOver ? `ring-2 ${theme.ring}` : ''
      }`}
    >
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full ${theme.dot}`} />
          <h2 className={`text-sm font-semibold ${theme.header}`}>{column.name}</h2>
        </div>
        <span className="text-xs text-slate-400">{column.cards.length}</span>
      </div>

      <SortableContext items={column.cards.map((c) => c.id)} strategy={verticalListSortingStrategy}>
        <div className="flex min-h-[48px] flex-col gap-2">
          {column.cards.map((card) => (
            <CardItem key={card.id} card={card} onOpen={() => onOpenCard(card.id)} />
          ))}
        </div>
      </SortableContext>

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
