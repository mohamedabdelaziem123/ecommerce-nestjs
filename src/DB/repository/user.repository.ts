import { CreateOptions, Model } from "mongoose";
import { DatabaseRepository } from "./database.repository";
import { HUserDocument as TDocument,type User as TRawDocument , User ,  userModel } from "../model/user.model";
import { BadRequestException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";


export class UserRepository extends DatabaseRepository<TRawDocument,TDocument> {
  constructor(@InjectModel(User.name) protected  readonly model : Model<TDocument>) {
    super(model);
  }

  async createUser({
    data,
    options,
  }: {
    data: Array<Partial<TRawDocument>>;
    options?: CreateOptions | undefined;
  }): Promise<TDocument> {
    const [user] = await this.create({ data, options });
    if (!user) {
     throw new BadRequestException("error create user document");

    }
    return user;
  }
}

