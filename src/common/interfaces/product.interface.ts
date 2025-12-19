import { Types } from 'mongoose';
import { IUser } from './user.interface';
import { IBrand } from './brand.interface';
import { ICategory } from './category.interface';

export interface IProduct {
  _id?: Types.ObjectId;

  name: string;

  slug?: string;

  description?: string;

  images: string[];

  assetFolderId: string;

  brandId: Types.ObjectId | IBrand;
  categoryId: Types.ObjectId | ICategory;

  originalPrice: number;
  discountPercent: number;
  salePrice: number;
  stock: number;
  soldItems: number;

  freezedAt?: Date;
  restoredAt?: Date;

  createdBy: Types.ObjectId | IUser;
  updatedBy?: Types.ObjectId | IUser;
}
