import { Module } from '@nestjs/common';
import { BoardMembershipModule } from '../boards/board-membership.module';
import { CardsController } from './cards.controller';
import { CardsService } from './cards.service';
import { ColumnsController } from './columns.controller';

@Module({
  imports: [BoardMembershipModule],
  controllers: [CardsController, ColumnsController],
  providers: [CardsService],
})
export class CardsModule {}
