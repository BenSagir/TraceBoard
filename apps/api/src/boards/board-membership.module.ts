import { Module } from '@nestjs/common';
import { BoardMembershipService } from './board-membership.service';

@Module({
  providers: [BoardMembershipService],
  exports: [BoardMembershipService],
})
export class BoardMembershipModule {}
