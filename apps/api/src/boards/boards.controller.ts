import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import type { AuthenticatedUser } from '../auth/types';
import { BoardsService } from './boards.service';
import { MentionsService } from '../mentions/mentions.service';

@Controller('boards')
@UseGuards(JwtAuthGuard)
export class BoardsController {
  constructor(
    private readonly boardsService: BoardsService,
    private readonly mentionsService: MentionsService,
  ) {}

  @Get()
  list(@CurrentUser() user: AuthenticatedUser) {
    return this.boardsService.listForUser(user.id);
  }

  @Get(':id')
  getOne(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.boardsService.getBoardDetail(id, user.id);
  }

  @Get(':id/mentions')
  getMentions(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.mentionsService.getFeedForUser(id, user.id);
  }
}
