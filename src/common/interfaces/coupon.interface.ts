import { Types } from 'mongoose';
import { IUser } from './user.interface';
import { couponEnum } from '../enums';

export interface ICoupon {
  _id?: Types.ObjectId;

  name: string;

  image: string;

  slug?: string;

  type: couponEnum;

  startDate: Date;

  endDate: Date;

  allowedCounts:number;

  discount:number;

  freezedAt?: Date;

  restoredAt?: Date;
  usedBy: Types.ObjectId[] | IUser[];
  createdBy: Types.ObjectId | IUser;
  updatedBy?: Types.ObjectId | IUser;
}
