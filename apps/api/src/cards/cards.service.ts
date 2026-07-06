import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Card, User } from '@prisma/client';
import { BoardMembershipService } from '../boards/board-membership.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCardDto } from './dto/create-card.dto';
import { UpdateCardDto } from './dto/update-card.dto';

export interface ReorderResult {
  columnId: string;
  cardIds: string[];
}

type CardWithAssignee = Card & { assignee: User | null };

@Injectable()
export class CardsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly membership: BoardMembershipService,
  ) {}

  private async getColumnOrThrow(columnId: string) {
    const column = await this.prisma.column.findUnique({ where: { id: columnId } });
    if (!column) {
      throw new NotFoundException('Column not found');
    }
    return column;
  }

  async create(dto: CreateCardDto, userId: string) {
    const column = await this.getColumnOrThrow(dto.columnId);
    await this.membership.assertMember(column.boardId, userId);

    if (dto.assigneeId) {
      await this.membership.assertMember(column.boardId, dto.assigneeId);
    }

    const maxOrder = await this.prisma.card.aggregate({
      where: { columnId: column.id },
      _max: { order: true },
    });

    const card = await this.prisma.card.create({
      data: {
        columnId: column.id,
        title: dto.title,
        description: dto.description ?? '',
        assigneeId: dto.assigneeId ?? null,
        order: (maxOrder._max.order ?? -1) + 1,
      },
      include: { assignee: true },
    });

    return this.toDto(card);
  }

  async findOne(id: string, userId: string) {
    const card = await this.prisma.card.findUnique({
      where: { id },
      include: { assignee: true, column: true },
    });
    if (!card) {
      throw new NotFoundException('Card not found');
    }
    await this.membership.assertMember(card.column.boardId, userId);
    return this.toDto(card);
  }

  async update(id: string, dto: UpdateCardDto, userId: string) {
    const card = await this.prisma.card.findUnique({
      where: { id },
      include: { column: true },
    });
    if (!card) {
      throw new NotFoundException('Card not found');
    }
    const boardId = card.column.boardId;
    await this.membership.assertMember(boardId, userId);

    let targetColumnId = card.columnId;
    let order = card.order;

    if (dto.columnId && dto.columnId !== card.columnId) {
      const targetColumn = await this.getColumnOrThrow(dto.columnId);
      if (targetColumn.boardId !== boardId) {
        throw new ForbiddenException('Cannot move a card to a different board');
      }
      targetColumnId = targetColumn.id;
      const maxOrder = await this.prisma.card.aggregate({
        where: { columnId: targetColumnId },
        _max: { order: true },
      });
      order = (maxOrder._max.order ?? -1) + 1;
    }

    if (dto.assigneeId) {
      await this.membership.assertMember(boardId, dto.assigneeId);
    }

    const updated = await this.prisma.card.update({
      where: { id },
      data: {
        title: dto.title,
        description: dto.description,
        columnId: targetColumnId,
        order,
        assigneeId: dto.assigneeId === undefined ? undefined : dto.assigneeId,
      },
      include: { assignee: true },
    });

    return this.toDto(updated);
  }

  async reorderColumn(columnId: string, cardIds: string[], userId: string): Promise<ReorderResult> {
    const column = await this.getColumnOrThrow(columnId);
    await this.membership.assertMember(column.boardId, userId);

    if (cardIds.length === 0) {
      return { columnId, cardIds };
    }

    const cards = await this.prisma.card.findMany({
      where: { id: { in: cardIds } },
      include: { column: true },
    });
    if (cards.length !== cardIds.length) {
      throw new NotFoundException('One or more cards not found');
    }
    const crossBoardCard = cards.find((c) => c.column.boardId !== column.boardId);
    if (crossBoardCard) {
      throw new ForbiddenException('Cannot move a card to a different board');
    }

    await this.prisma.$transaction(
      cardIds.map((cardId, index) =>
        this.prisma.card.update({
          where: { id: cardId },
          data: { columnId, order: index },
        }),
      ),
    );

    return { columnId, cardIds };
  }

  private toDto(card: CardWithAssignee) {
    return {
      id: card.id,
      columnId: card.columnId,
      title: card.title,
      description: card.description,
      order: card.order,
      assignee: card.assignee
        ? { id: card.assignee.id, username: card.assignee.username, name: card.assignee.name }
        : null,
    };
  }
}
