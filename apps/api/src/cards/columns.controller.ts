import { Body, Controller, Param, Patch, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { AuthenticatedUser } from '../auth/types';
import { CardsService } from './cards.service';
import { ReorderColumnDto } from './dto/reorder-column.dto';

@Controller('columns')
@UseGuards(JwtAuthGuard)
export class ColumnsController {
  constructor(private readonly cardsService: CardsService) {}

  @Patch(':id/reorder')
  reorder(@Param('id') id: string, @Body() dto: ReorderColumnDto, @CurrentUser() user: AuthenticatedUser) {
    return this.cardsService.reorderColumn(id, dto.cardIds, user.id);
  }
}
