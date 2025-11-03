import { CreateOptions, Model } from 'mongoose';
import { DatabaseRepository } from './database.repository';
import {
  HOtpDocument as TDocument,
  type Otp as TRawDocument,
  Otp,
  otpModel,
} from '../model/otp.model';
import { BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

export class OtpRepository extends DatabaseRepository<TRawDocument, TDocument> {
  constructor(
    @InjectModel(Otp.name) protected override readonly model: Model<TDocument>,
  ) {
    super(model);
  }

  async createOtp({
    data,
    options,
  }: {
    data: Array<Partial<TRawDocument>>;
    options?: CreateOptions | undefined;
  }): Promise<TDocument> {
    const [Otp] = await this.create({ data, options });
    if (!Otp) {
      throw new BadRequestException('error create Otp document');
    }
    return Otp;
  }
}
