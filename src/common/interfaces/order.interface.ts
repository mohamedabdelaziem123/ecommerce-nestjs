import { Types } from 'mongoose';
import { IUser } from './user.interface';
import { orderStatusEnum, paymentMethodEnum } from '../enums';
import { ICoupon } from './coupon.interface';
import { IProduct } from './product.interface';

export interface IOrderProduct {
  _id?: Types.ObjectId;

  product: Types.ObjectId | IProduct;

  quantity: number;

  unitPrice: number;

  finalPrice:number;

  createdAt?: Date;
  updatedAt?: Date;
}

export interface IOrder {
  _id?: Types.ObjectId;

  products: IOrderProduct[];

  phone: string;

  address: string;

  note?: string;

  cancelReason?: string;

  status: orderStatusEnum;

  total: number;

  subtolal: number;


  paymentMethod: paymentMethodEnum;

  paidAt: Date;

  coupon: Types.ObjectId | ICoupon;

  Discount: number;

  intentId?: string;

  freezedAt?: Date;
  restoredAt?: Date;

  createdBy: Types.ObjectId | IUser;
  updatedBy?: Types.ObjectId | IUser;

  createdAt?: Date;
  updatedAt?: Date;
}
