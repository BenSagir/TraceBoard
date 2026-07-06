import type { MentionFeedItem } from '../types';

interface Props {
  mentions: MentionFeedItem[];
}

export function MentionFeed({ mentions }: Props) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <h2 className="mb-3 text-sm font-semibold text-slate-700">Mentions of you</h2>
      {mentions.length === 0 ? (
        <p className="text-sm text-slate-400">No one has mentioned you on this board yet.</p>
      ) : (
        <ul className="space-y-3">
          {mentions.map((mention) => (
            <li key={mention.id} className="border-b border-slate-100 pb-3 last:border-0 last:pb-0">
              <p className="text-xs text-slate-500">
                <span className="font-medium text-slate-700">{mention.author.name}</span> on{' '}
                <span className="font-medium text-slate-700">{mention.card.title}</span>
              </p>
              <p className="mt-1 text-sm text-slate-700">{mention.commentBody}</p>
              <p className="mt-1 text-xs text-slate-400">{new Date(mention.createdAt).toLocaleString()}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
