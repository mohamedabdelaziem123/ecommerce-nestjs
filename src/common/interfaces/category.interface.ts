import { Types } from 'mongoose';
import { IUser } from './user.interface';
import { IBrand } from './brand.interface';

export interface ICategory {
  _id?: Types.ObjectId;

  name: string;

  slug?: string;

  assetFolderId: string;

  brands?: Types.ObjectId[] | IBrand[];

  description?: string;
  image: string;

  freezedAt?: Date;
  restoredAt?: Date;

  createdBy: Types.ObjectId | IUser;
  updatedBy?: Types.ObjectId | IUser;
}
