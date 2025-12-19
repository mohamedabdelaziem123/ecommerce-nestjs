import { Types } from 'mongoose';
import { IUser } from './user.interface';
import { IBrand } from './brand.interface';
import { ICategory } from './category.interface';
import { IProduct } from './product.interface';

export interface ICartProduct {
  _id?: Types.ObjectId;

  product: Types.ObjectId | IProduct;

  quantity: number;
}

export interface ICart {
  _id?: Types.ObjectId;

  items: ICartProduct[];

  freezedAt?: Date;
  restoredAt?: Date;

  createdBy: Types.ObjectId | IUser;
  updatedBy?: Types.ObjectId | IUser;
}
