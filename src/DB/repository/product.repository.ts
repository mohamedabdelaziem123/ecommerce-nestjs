import { Model } from 'mongoose';
import { DatabaseRepository } from './database.repository';
import {
  HProductDocument as TDocument,
  type Product as TRawDocument,
} from '../model/product.model';
import { InjectModel } from '@nestjs/mongoose';
import { Product } from '../model';

export class ProductRepository extends DatabaseRepository<
  TRawDocument,
  TDocument
> {
  constructor(
    @InjectModel(Product.name)
    protected override readonly model: Model<TDocument>,
  ) {
    super(model);
  }
}
