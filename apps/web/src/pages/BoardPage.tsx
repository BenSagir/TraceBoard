import {
  closestCenter,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import type { DragEndEvent, DragOverEvent, DragStartEvent } from '@dnd-kit/core';
import { arrayMove, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { useCallback, useEffect, useState } from 'react';
import { api, ApiError } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { CardModal } from '../components/CardModal';
import { Column } from '../components/Column';
import { MentionFeed } from '../components/MentionFeed';
import { themeForColumn } from '../columnThemes';
import type { BoardDetail, CardSummary, ColumnData, MentionFeedItem } from '../types';

function locateColumn(columns: ColumnData[], id: string): ColumnData | undefined {
  return columns.find((column) => column.id === id || column.cards.some((card) => card.id === id));
}

export function BoardPage() {
  const { user, logout } = useAuth();
  const [board, setBoard] = useState<BoardDetail | null>(null);
  const [mentions, setMentions] = useState<MentionFeedItem[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [draggingCard, setDraggingCard] = useState<CardSummary | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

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
      .catch((err) => setLoadError(err instanceof ApiError ? err.message : 'Failed to load board'))
      .finally(() => setLoading(false));
  }, [loadBoard]);

  const refresh = () => {
    loadBoard().catch((err) => setActionError(err instanceof ApiError ? err.message : 'Failed to refresh board'));
  };

  const handleDragStart = (event: DragStartEvent) => {
    if (!board) return;
    const card = board.columns.flatMap((c) => c.cards).find((c) => c.id === event.active.id);
    setDraggingCard(card ?? null);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over || !board) return;
    const activeId = String(active.id);
    const overId = String(over.id);
    if (activeId === overId) return;

    setBoard((prev) => {
      if (!prev) return prev;
      const sourceColumn = locateColumn(prev.columns, activeId);
      const destColumn = locateColumn(prev.columns, overId);
      if (!sourceColumn || !destColumn) return prev;

      if (sourceColumn.id === destColumn.id) {
        const cardIds = sourceColumn.cards.map((c) => c.id);
        const oldIndex = cardIds.indexOf(activeId);
        const newIndex = cardIds.indexOf(overId);
        if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) return prev;
        const reordered = arrayMove(sourceColumn.cards, oldIndex, newIndex);
        return {
          ...prev,
          columns: prev.columns.map((c) => (c.id === sourceColumn.id ? { ...c, cards: reordered } : c)),
        };
      }

      const activeCardData = sourceColumn.cards.find((c) => c.id === activeId);
      if (!activeCardData) return prev;
      const newSourceCards = sourceColumn.cards.filter((c) => c.id !== activeId);
      const overIndex = destColumn.cards.findIndex((c) => c.id === overId);
      const insertAt = overIndex === -1 ? destColumn.cards.length : overIndex;
      const newDestCards = [
        ...destColumn.cards.slice(0, insertAt),
        { ...activeCardData, columnId: destColumn.id },
        ...destColumn.cards.slice(insertAt),
      ];

      return {
        ...prev,
        columns: prev.columns.map((c) => {
          if (c.id === sourceColumn.id) return { ...c, cards: newSourceCards };
          if (c.id === destColumn.id) return { ...c, cards: newDestCards };
          return c;
        }),
      };
    });
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    setDraggingCard(null);
    if (!board) return;
    const activeId = String(event.active.id);
    const column = locateColumn(board.columns, activeId);
    if (!column) return;

    try {
      await api.reorderColumn(
        column.id,
        column.cards.map((c) => c.id),
      );
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Failed to save the new card position');
      refresh();
    }
  };

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center text-slate-400">Loading board…</div>;
  }

  if (loadError || !board) {
    return (
      <div className="flex min-h-screen items-center justify-center text-red-600">
        {loadError ?? 'Board not found'}
      </div>
    );
  }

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

      {actionError && (
        <div className="flex items-center justify-between bg-red-50 px-6 py-2 text-sm text-red-700">
          <span>{actionError}</span>
          <button onClick={() => setActionError(null)} className="font-medium hover:underline">
            Dismiss
          </button>
        </div>
      )}

      <div className="flex gap-6 p-6">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <div className="flex flex-1 gap-4 overflow-x-auto">
            {board.columns.map((column, index) => (
              <Column
                key={column.id}
                column={column}
                theme={themeForColumn(index)}
                onOpenCard={setActiveCardId}
                onRefresh={refresh}
              />
            ))}
          </div>

          <DragOverlay>
            {draggingCard && (
              <div className="w-72 rounded-md border border-slate-200 bg-white p-3 shadow-lg">
                <p className="text-sm font-medium text-slate-800">{draggingCard.title}</p>
              </div>
            )}
          </DragOverlay>
        </DndContext>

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
