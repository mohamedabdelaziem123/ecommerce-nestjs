import { CreateOptions, HydratedDocument, Model } from 'mongoose';
import { DatabaseRepository } from './database.repository';
import {
  type Token as TRawDocument,
  HTokenDocument as TDocument,
  Token,
} from '../model/token.model';

import { BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

export class TokenRepository extends DatabaseRepository<
  TRawDocument,
  TDocument
> {
  constructor(
    @InjectModel(Token.name) protected readonly model: Model<TDocument>,
  ) {
    super(model);
  }

  async createToken({
    data,
    options,
  }: {
    data: Array<Partial<TDocument>>;
    options?: CreateOptions | undefined;
  }): Promise<TDocument> {
    const [token] = await this.create({ data, options });

    if (!token) {
      throw new BadRequestException('error failed to revoke the token');
    }
    return token;
  }
}
