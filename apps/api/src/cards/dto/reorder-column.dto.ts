import { IsArray, IsUUID } from 'class-validator';

export class ReorderColumnDto {
  @IsArray()
  @IsUUID('all', { each: true })
  cardIds: string[];
}
