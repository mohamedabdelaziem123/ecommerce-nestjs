import { Model } from 'mongoose';
import { DatabaseRepository } from './database.repository';
import {
  HCouponDocument as TDocument,
  type Coupon as TRawDocument,
} from '../model/coupon.model';
import { InjectModel } from '@nestjs/mongoose';
import { Coupon } from '../model';

export class CouponRepository extends DatabaseRepository<
  TRawDocument,
  TDocument
> {
  constructor(
    @InjectModel(Coupon.name)
    protected override readonly model: Model<TDocument>,
  ) {
    super(model);
  }
}
  