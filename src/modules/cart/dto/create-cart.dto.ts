import { IsMongoId, IsNumber, IsPositive, Min } from 'class-validator';
import { Types } from 'mongoose';

export class CreateCartDto {
  @IsMongoId()
  productId: Types.ObjectId;

  @Min(1)
  @IsPositive()
  @IsNumber()
  quantity: number;
}
