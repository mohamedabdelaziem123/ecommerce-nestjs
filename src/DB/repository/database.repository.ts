import {
  CreateOptions,
  FlattenMaps,
  HydratedDocument,
  Model,
  MongooseUpdateQueryOptions,
  ProjectionType,
  QueryOptions,
  RootFilterQuery,
  SessionOption,
  UpdateQuery,
  UpdateWriteOpResult,
} from 'mongoose';

import { DeleteOptions, DeleteResult } from 'mongodb';

export type Lean<T> = FlattenMaps<HydratedDocument<T>>;

export abstract class DatabaseRepository<
  TRawDocument = any,
  TDocument = HydratedDocument<TRawDocument>,
> {
  constructor(protected readonly model: Model<TDocument>) {}

  async findOne({
    filter,
    projection,
    options,
  }: {
    filter: RootFilterQuery<TRawDocument>;
    projection?: ProjectionType<TRawDocument>;
    options?: QueryOptions<TDocument>;
  }): Promise<TDocument /*| Lean<TDocument>*/ | null> {
    return await this.model.findOne(filter, projection, options || {});
  }

  async deleteOne({
    filter,
    options,
  }: {
    filter: RootFilterQuery<TRawDocument>;

    options?: DeleteOptions & SessionOption;
  }): Promise<DeleteResult> {
    return await this.model.deleteOne(filter, options);
  }

  async updateOne({
    filter,
    update,
    options,
  }: {
    filter: RootFilterQuery<TRawDocument>;
    update: UpdateQuery<TDocument>;
    options?: MongooseUpdateQueryOptions<TDocument> | null;
  }): Promise<UpdateWriteOpResult> {
    return this.model.updateOne(
      filter,
      { ...update, $inc: { __v: 1 } },
      options,
    );
  }

  async create({
    data,
    options,
  }: {
    data: Array<Partial<TRawDocument>>;
    options?: CreateOptions | undefined;
  }): Promise<Array<TDocument>> {
    return await this.model.create(data, options);
  }

  async findOneAndUpdate({
    filter,
    update,
    options,
  }: {
    filter?: RootFilterQuery<TRawDocument>;
    update?: UpdateQuery<TDocument>;
    options?: QueryOptions<TDocument> | null | undefined;
  }): Promise<TDocument | null> {
    return await this.model.findOneAndUpdate(filter, update, {
      ...options,
      new: true,
    });
  }
}
