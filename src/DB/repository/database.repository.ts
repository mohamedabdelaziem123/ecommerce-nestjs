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
  UpdateWithAggregationPipeline,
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
  }): Promise<TDocument | null> {
    return await this.model.findOne(filter, projection, options || {});
  }

  async find({
    filter,
    projection,
    options,
  }: {
    filter: RootFilterQuery<TDocument>;
    projection?: ProjectionType<TDocument>;
    options?: QueryOptions<TDocument>;
  }): Promise<(HydratedDocument<TDocument> | Lean<TDocument>)[]> {
    return await this.model.find(filter, projection, options);
  }

  async paginate({
    filter,
    projection,
    options = {},
    size = 5,
    page = 'all',
  }: {
    filter: RootFilterQuery<TDocument>;
    projection?: ProjectionType<TDocument>;
    options?: QueryOptions<TDocument>;
    size?: number | undefined;
    page?: number | 'all' | undefined;
  }): Promise<{
    DocCount: number | undefined;
    pages: number | undefined;
    currentPage: number | undefined | 'all';
    limit: number | undefined;
    Result: TDocument[] | Lean<TDocument>;
  }> {
    let DocCount: number | undefined = undefined;
    let pages: number | undefined = undefined;
    if (page !== 'all') {
      page = Math.floor(page < 1 ? 1 : page);

      options.limit = Math.floor(size < 1 ? 5 : size);

      DocCount = await this.model.estimatedDocumentCount();

      pages = Math.ceil(DocCount / options.limit);

      page = page > pages ? (pages < 1 ? 1 : pages) : page;

      options.skip = (page - 1) * options.limit;
    }

    const Result = await this.model.find(filter, projection, options);
    return {
      DocCount,
      pages,
      currentPage: page != 'all' ? page : undefined,
      limit: options?.limit,
      Result,
    };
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
    filter: RootFilterQuery<TDocument>;
    update: UpdateQuery<TDocument | UpdateWithAggregationPipeline>;
    options?: MongooseUpdateQueryOptions<TDocument> | null;
  }): Promise<UpdateWriteOpResult> {
    if (Array.isArray(update)) {
      return this.model.updateOne(filter, update, options);
    }
    return this.model.updateOne(
      filter,
      {  $inc: { __v: 1 } , ...update },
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
    filter = {},
    update,
    options = { new: true },
  }: {
    filter?: RootFilterQuery<TRawDocument>;
    update?: UpdateQuery<TDocument>;
    options?: QueryOptions<TDocument> | undefined;
  }): Promise<TDocument | null> {
    if (Array.isArray(update)) {
      return this.model.findOneAndUpdate(filter, update, options);
    }
    return this.model.findOneAndUpdate(
      filter,
      {  $inc: { __v: 1 } , ...update },
      options,
    );
  }

  async findOneAndDelete({
    filter = {},
    options = {},
  }: {
    filter?: RootFilterQuery<TRawDocument>;
    options?: QueryOptions<TRawDocument>;
  }): Promise<TDocument | null> {
    return await this.model.findOneAndDelete(filter, options);
  }
}
