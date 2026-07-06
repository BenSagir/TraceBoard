import { Injectable } from '@nestjs/common';
import { BoardMembershipService } from '../boards/board-membership.service';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MentionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly membership: BoardMembershipService,
  ) {}

  async getFeedForUser(boardId: string, userId: string) {
    await this.membership.assertMember(boardId, userId);

    const mentions = await this.prisma.mention.findMany({
      where: {
        mentionedUserId: userId,
        comment: { card: { column: { boardId } } },
      },
      orderBy: { createdAt: 'desc' },
      include: {
        comment: {
          include: {
            author: true,
            card: true,
          },
        },
      },
    });

    return mentions.map((mention) => ({
      id: mention.id,
      createdAt: mention.createdAt,
      commentBody: mention.comment.body,
      author: {
        id: mention.comment.author.id,
        name: mention.comment.author.name,
        username: mention.comment.author.username,
      },
      card: {
        id: mention.comment.card.id,
        title: mention.comment.card.title,
      },
    }));
  }
}
