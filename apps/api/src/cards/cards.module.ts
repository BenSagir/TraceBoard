import { Module } from '@nestjs/common';
import { BoardMembershipModule } from '../boards/board-membership.module';
import { CardsController } from './cards.controller';
import { CardsService } from './cards.service';

@Module({
  imports: [BoardMembershipModule],
  controllers: [CardsController],
  providers: [CardsService],
})
export class CardsModule {}
