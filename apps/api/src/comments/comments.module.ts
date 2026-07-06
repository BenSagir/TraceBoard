import { Module } from '@nestjs/common';
import { BoardMembershipModule } from '../boards/board-membership.module';
import { CommentsController } from './comments.controller';
import { CommentsService } from './comments.service';

@Module({
  imports: [BoardMembershipModule],
  controllers: [CommentsController],
  providers: [CommentsService],
})
export class CommentsModule {}
