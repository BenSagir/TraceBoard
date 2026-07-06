import type { Comment, Member } from '../types';
import { MentionText } from './MentionText';

interface Props {
  comments: Comment[] | null;
  members: Member[];
}

export function CommentThread({ comments, members }: Props) {
  if (comments === null) {
    return <p className="text-sm text-slate-400">Loading comments…</p>;
  }

  if (comments.length === 0) {
    return <p className="mb-4 text-sm text-slate-400">No comments yet. Be the first to say something.</p>;
  }

  return (
    <ul className="mb-4 space-y-3">
      {comments.map((comment) => (
        <li key={comment.id} className="rounded-md bg-slate-50 p-3">
          <div className="mb-1 flex items-center justify-between text-xs text-slate-500">
            <span className="font-medium text-slate-700">{comment.author.name}</span>
            <span>{new Date(comment.createdAt).toLocaleString()}</span>
          </div>
          <p className="text-sm text-slate-800">
            <MentionText text={comment.body} members={members} />
          </p>
        </li>
      ))}
    </ul>
  );
}
