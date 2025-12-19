import { Model } from 'mongoose';
import { DatabaseRepository } from './database.repository';
import {
  HOrderDocument as TDocument,
  type Order as TRawDocument,
} from '../model/order.model';
import { InjectModel } from '@nestjs/mongoose';
import { Order } from '../model';

export class OrderRepository extends DatabaseRepository<
  TRawDocument,
  TDocument
> {
  constructor(
    @InjectModel(Order.name)
    protected override readonly model: Model<TDocument>,
  ) {
    super(model);
  }
}
