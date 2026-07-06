import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { BoardMembershipService } from './board-membership.service';

@Injectable()
export class BoardsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly membership: BoardMembershipService,
  ) {}

  async listForUser(userId: string) {
    const memberships = await this.prisma.boardMembership.findMany({
      where: { userId },
      include: { board: true },
      orderBy: { board: { createdAt: 'asc' } },
    });
    return memberships.map((m) => ({ id: m.board.id, name: m.board.name }));
  }

  async getBoardDetail(boardId: string, userId: string) {
    await this.membership.assertMember(boardId, userId);

    const board = await this.prisma.board.findUnique({
      where: { id: boardId },
      include: {
        memberships: { include: { user: true } },
        columns: {
          orderBy: { order: 'asc' },
          include: {
            cards: {
              orderBy: { order: 'asc' },
              include: {
                assignee: true,
                _count: { select: { comments: true } },
              },
            },
          },
        },
      },
    });

    if (!board) {
      throw new NotFoundException('Board not found');
    }

    return {
      id: board.id,
      name: board.name,
      members: board.memberships.map((m) => ({
        id: m.user.id,
        username: m.user.username,
        name: m.user.name,
      })),
      columns: board.columns.map((column) => ({
        id: column.id,
        name: column.name,
        order: column.order,
        cards: column.cards.map((card) => ({
          id: card.id,
          title: card.title,
          description: card.description,
          order: card.order,
          columnId: card.columnId,
          assignee: card.assignee
            ? { id: card.assignee.id, username: card.assignee.username, name: card.assignee.name }
            : null,
          commentCount: card._count.comments,
        })),
      })),
    };
  }
}
