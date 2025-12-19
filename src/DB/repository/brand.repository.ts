import { Model } from 'mongoose';
import { DatabaseRepository } from './database.repository';
import {
  HBrandDocument as TDocument,
  type Brand as TRawDocument,
} from '../model/brand.model';
import { InjectModel } from '@nestjs/mongoose';
import { Brand } from '../model';

export class BrandRepository extends DatabaseRepository<
  TRawDocument,
  TDocument
> {
  constructor(
    @InjectModel(Brand.name)
    protected override readonly model: Model<TDocument>,
  ) {
    super(model);
  }
}
