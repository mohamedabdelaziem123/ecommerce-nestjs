import { Model } from 'mongoose';
import { DatabaseRepository } from './database.repository';
import {
  HCartDocument as TDocument,
  type Cart as TRawDocument,
} from '../model/cart.model';
import { InjectModel } from '@nestjs/mongoose';
import { Cart } from '../model';

export class CartRepository extends DatabaseRepository<
  TRawDocument,
  TDocument
> {
  constructor(
    @InjectModel(Cart.name)
    protected override readonly model: Model<TDocument>,
  ) {
    super(model);
  }
}
