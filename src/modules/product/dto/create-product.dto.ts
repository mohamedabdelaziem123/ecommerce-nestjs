import { Type } from 'class-transformer';
import {
  IsMongoId,
  IsNumber,
  IsOptional,
  IsPositive,
  isPositive,
  IsString,
  isString,
  Length,
  length,
} from 'class-validator';
import { Types } from 'mongoose';
import { IProduct } from 'src/common';

export class CreateProductDto {
  @Length(2, 30)
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  @Length(50, 5000)
  description?: string;

  @IsMongoId()
  brandId: Types.ObjectId;

  @IsMongoId()
  categoryId: Types.ObjectId;

  @Type(() => Number)
  @IsNumber()
  @IsPositive()
  originalPrice: number;
  @Type(() => Number)
  @IsNumber()
  @IsPositive()
  discountPercent: number;

  @Type(() => Number)
  @IsNumber()
  @IsPositive()
  stock: number;
}
