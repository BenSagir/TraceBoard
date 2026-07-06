import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { CardSummary } from '../types';

interface Props {
  card: CardSummary;
  onOpen: () => void;
}

export function CardItem({ card, onOpen }: Props) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: card.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`cursor-grab touch-none rounded-md border border-slate-200 bg-white p-3 shadow-sm active:cursor-grabbing ${
        isDragging ? 'opacity-40' : ''
      }`}
    >
      <button
        onClick={onOpen}
        onPointerDown={(e) => e.stopPropagation()}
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
    </div>
  );
}
