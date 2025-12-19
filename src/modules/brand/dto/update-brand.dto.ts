import { PartialType } from '@nestjs/mapped-types';
import { CreateBrandDto } from './create-brand.dto';
import { Types } from 'mongoose';
import {
  Allow,
  IsInt,
  IsMongoId,
  IsNotEmpty,
  isNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
} from 'class-validator';
import { IsNonEmptyFields } from 'src/common/decorators/update.decorator';
import { Optional } from '@nestjs/common';
import { Type } from 'class-transformer';

@IsNonEmptyFields()
export class UpdateBrandDto extends PartialType(CreateBrandDto) {}

export class UpdateBrandParamsDto {
  @IsMongoId()
  brandId: Types.ObjectId;
}

