export interface Member {
  id: string;
  username: string;
  name: string;
}

export interface CardSummary {
  id: string;
  columnId: string;
  title: string;
  description: string;
  order: number;
  assignee: Member | null;
  commentCount: number;
}

export interface ColumnData {
  id: string;
  name: string;
  order: number;
  cards: CardSummary[];
}

export interface BoardSummary {
  id: string;
  name: string;
}

export interface BoardDetail {
  id: string;
  name: string;
  members: Member[];
  columns: ColumnData[];
}

export interface CardDetail {
  id: string;
  columnId: string;
  title: string;
  description: string;
  order: number;
  assignee: Member | null;
}

export interface Comment {
  id: string;
  body: string;
  createdAt: string;
  author: Member;
}

export interface MentionFeedItem {
  id: string;
  createdAt: string;
  commentBody: string;
  author: Member;
  card: { id: string; title: string };
}
