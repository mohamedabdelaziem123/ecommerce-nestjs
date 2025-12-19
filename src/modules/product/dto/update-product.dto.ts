import { PartialType } from '@nestjs/mapped-types';
import { CreateProductDto } from './create-product.dto';
import { Types } from 'mongoose';
import { IsMongoId, IsOptional } from 'class-validator';

export class UpdateProductDto extends PartialType(CreateProductDto) {
  @IsOptional()
  removedImages?: string[];
}

export class UpdateProductParamsDto {
  @IsMongoId()
  productId: Types.ObjectId;
}
