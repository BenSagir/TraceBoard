import type { BoardDetail, BoardSummary, CardDetail, Comment, Member, MentionFeedItem } from '../types';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

let authToken: string | null = null;

export function setAuthToken(token: string | null) {
  authToken = token;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}) as { message?: string | string[] });
    const message = Array.isArray(body.message) ? body.message.join(', ') : body.message ?? 'Request failed';
    throw new ApiError(message, res.status);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json() as Promise<T>;
}

export const api = {
  login: (email: string, password: string) =>
    request<{ accessToken: string; user: Member }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  me: () => request<Member>('/auth/me'),
  listBoards: () => request<BoardSummary[]>('/boards'),
  getBoard: (boardId: string) => request<BoardDetail>(`/boards/${boardId}`),
  getMentionFeed: (boardId: string) => request<MentionFeedItem[]>(`/boards/${boardId}/mentions`),
  createCard: (input: { columnId: string; title: string; description?: string; assigneeId?: string }) =>
    request<CardDetail>('/cards', { method: 'POST', body: JSON.stringify(input) }),
  getCard: (cardId: string) => request<CardDetail>(`/cards/${cardId}`),
  updateCard: (
    cardId: string,
    input: Partial<{ title: string; description: string; columnId: string; assigneeId: string | null }>,
  ) => request<CardDetail>(`/cards/${cardId}`, { method: 'PATCH', body: JSON.stringify(input) }),
  listComments: (cardId: string) => request<Comment[]>(`/cards/${cardId}/comments`),
  createComment: (cardId: string, body: string) =>
    request<Comment>(`/cards/${cardId}/comments`, { method: 'POST', body: JSON.stringify({ body }) }),
  reorderColumn: (columnId: string, cardIds: string[]) =>
    request<{ columnId: string; cardIds: string[] }>(`/columns/${columnId}/reorder`, {
      method: 'PATCH',
      body: JSON.stringify({ cardIds }),
    }),
};
