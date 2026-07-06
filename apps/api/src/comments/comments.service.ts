import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { BoardMembershipService } from '../boards/board-membership.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { extractMentionTokens } from './mention-parser.util';

@Injectable()
export class CommentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly membership: BoardMembershipService,
  ) {}

  private async getCardWithBoard(cardId: string) {
    const card = await this.prisma.card.findUnique({
      where: { id: cardId },
      include: { column: true },
    });
    if (!card) {
      throw new NotFoundException('Card not found');
    }
    return card;
  }

  async findAllForCard(cardId: string, userId: string) {
    const card = await this.getCardWithBoard(cardId);
    await this.membership.assertMember(card.column.boardId, userId);

    const comments = await this.prisma.comment.findMany({
      where: { cardId },
      orderBy: { createdAt: 'asc' },
      include: { author: true },
    });

    return comments.map((c) => this.toDto(c));
  }

  async create(cardId: string, dto: CreateCommentDto, userId: string) {
    const card = await this.getCardWithBoard(cardId);
    const boardId = card.column.boardId;
    await this.membership.assertMember(boardId, userId);

    const tokens = extractMentionTokens(dto.body);

    const members = await this.prisma.boardMembership.findMany({
      where: { boardId },
      include: { user: true },
    });
    const membersByUsername = new Map(members.map((m) => [m.user.username.toLowerCase(), m.user]));

    const unknown = tokens.filter((token) => !membersByUsername.has(token));
    if (unknown.length > 0) {
      throw new BadRequestException(
        `Unknown mention${unknown.length > 1 ? 's' : ''}: ${unknown
          .map((t) => `@${t}`)
          .join(', ')}. Only board members can be mentioned.`,
      );
    }

    const mentionedUsers = tokens.map((token) => membersByUsername.get(token)!);

    const comment = await this.prisma.comment.create({
      data: {
        cardId,
        authorId: userId,
        body: dto.body,
        mentions: {
          create: mentionedUsers.map((user) => ({ mentionedUserId: user.id })),
        },
      },
      include: { author: true },
    });

    return this.toDto(comment);
  }

  private toDto(comment: {
    id: string;
    body: string;
    createdAt: Date;
    author: { id: string; name: string; username: string };
  }) {
    return {
      id: comment.id,
      body: comment.body,
      createdAt: comment.createdAt,
      author: { id: comment.author.id, name: comment.author.name, username: comment.author.username },
    };
  }
}
