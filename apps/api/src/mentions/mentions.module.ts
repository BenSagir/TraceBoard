import { Module } from '@nestjs/common';
import { BoardMembershipModule } from '../boards/board-membership.module';
import { MentionsService } from './mentions.service';

@Module({
  imports: [BoardMembershipModule],
  providers: [MentionsService],
  exports: [MentionsService],
})
export class MentionsModule {}
