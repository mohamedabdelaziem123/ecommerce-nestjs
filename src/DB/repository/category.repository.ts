import { Model } from 'mongoose';
import { DatabaseRepository } from './database.repository';
import {
  HCategoryDocument as TDocument,
  type Category as TRawDocument,
} from '../model/category.model';
import { InjectModel } from '@nestjs/mongoose';
import { Category } from '../model';

export class CategoryRepository extends DatabaseRepository<
  TRawDocument,
  TDocument
> {
  constructor(
    @InjectModel(Category.name)
    protected override readonly model: Model<TDocument>,
  ) {
    super(model);
  }
}
