import { Module } from '@nestjs/common';
import { MentionsModule } from '../mentions/mentions.module';
import { BoardMembershipModule } from './board-membership.module';
import { BoardsController } from './boards.controller';
import { BoardsService } from './boards.service';

@Module({
  imports: [BoardMembershipModule, MentionsModule],
  controllers: [BoardsController],
  providers: [BoardsService],
})
export class BoardsModule {}
