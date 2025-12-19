import { PartialType } from '@nestjs/mapped-types';
import { CreateCategoryDto } from './create-category.dto';
import { Types } from 'mongoose';
import {
  Allow,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  validate,
  Validate,
} from 'class-validator';
import { IsNonEmptyFields } from 'src/common/decorators/update.decorator';
import { Optional } from '@nestjs/common';
import { Type } from 'class-transformer';
import {  MongodbIds } from 'src/common';


@IsNonEmptyFields()
export class UpdateCategoryDto extends PartialType(CreateCategoryDto) {
 
  @Validate(MongodbIds)
  @IsOptional()
  removedBrands?: Types.ObjectId[];
}

export class UpdateCategoryParamsDto {
  @IsMongoId()
  categoryId: Types.ObjectId;
}


