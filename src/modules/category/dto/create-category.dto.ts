import {
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Validate,
} from 'class-validator';
import { Types } from 'mongoose';
import { IBrand, ICategory, MongodbIds } from 'src/common';

export class CreateCategoryDto implements Partial<ICategory> {
  @IsString()
  @Length(2, 50, { message: 'name should be between 2 and 50 chars' })
  @IsNotEmpty()
  name: string;

  @IsString()
  @Length(50, 5000, {
    message: 'description should be between 50 and 5000 chars',
  })
  @IsOptional()
  description: string;

  @Validate(MongodbIds)
  brands: Types.ObjectId[];
}
