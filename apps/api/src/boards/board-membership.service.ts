import { ForbiddenException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BoardMembershipService {
  constructor(private readonly prisma: PrismaService) {}

  async assertMember(boardId: string, userId: string): Promise<void> {
    const membership = await this.prisma.boardMembership.findUnique({
      where: { boardId_userId: { boardId, userId } },
    });
    if (!membership) {
      throw new ForbiddenException('You are not a member of this board');
    }
  }
}
