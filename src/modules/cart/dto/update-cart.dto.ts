import { PartialType } from '@nestjs/mapped-types';
import { CreateCartDto } from './create-cart.dto';
import { IsMongoId, Validate } from 'class-validator';
import { Types } from 'mongoose';
import { MongodbIds } from 'src/common';
import { Type } from 'class-transformer';

export class UpdateCartDto extends PartialType(CreateCartDto) {}

export class removeFromCartDto {
  @IsMongoId()
  productId: Types.ObjectId;
}

export class removeItemsFromCartDto {
  // @Validate(MongodbIds)
  @IsMongoId({ each: true })
  productIds: Types.ObjectId[];
}
