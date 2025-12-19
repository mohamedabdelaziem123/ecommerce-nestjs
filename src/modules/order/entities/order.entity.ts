import { Field, ID, ObjectType, registerEnumType } from '@nestjs/graphql';

import { Types } from 'mongoose';
import {
  IOrder,
  IOrderProduct,
 type IUser,
  orderStatusEnum,
  paymentMethodEnum,
} from 'src/common';
import { OneUserResponse } from 'src/modules/user/entities/user.entity';

export class Order {
  Order: IOrder;
}

export class checkOutSession {
  sessionURL: string;
}

registerEnumType(paymentMethodEnum, { name: 'paymentMethodEnum' });
registerEnumType(orderStatusEnum, { name: 'orderStatusEnum' });

@ObjectType()
export class OrderProductResponse implements IOrderProduct {
  @Field(() => ID, { nullable: false })
  _id: Types.ObjectId;

  @Field(() => Date, { nullable: true })
  createdAt: Date;
  @Field(() => Number, { nullable: false })
  finalPrice: number;
  @Field(() => ID, { nullable: false })
  product: Types.ObjectId;
  @Field(() => Number, { nullable: false })
  quantity: number;
  @Field(() => Number, { nullable: false })
  unitPrice: number;
  @Field(() => Date, { nullable: true })
  updatedAt: Date;
}

@ObjectType()
export class oneOrderResponse implements IOrder {
  @Field(() => ID)
  _id: Types.ObjectId;

  @Field(() => Number, { nullable: false })
  Discount: number;
  @Field(() => String, { nullable: false })
  address: string;
  @Field(() => String, { nullable: true })
  cancelReason: string;
  @Field(() => ID, { nullable: true })
  coupon: Types.ObjectId;
  @Field(() => Date, { nullable: true })
  createdAt: Date;
  @Field(() => OneUserResponse, { nullable: false })
  createdBy: IUser;
  @Field(() => Date, { nullable: true })
  freezedAt: Date;
  @Field(() => Date, { nullable: true })
  updatedAt: Date;
  @Field(() => ID, { nullable: true })
  updatedBy: Types.ObjectId;
  @Field(() => String, { nullable: true })
  note: string;
  @Field(() => String, { nullable: true })
  intentId: string;
  @Field(() => Date, { nullable: false })
  paidAt: Date;

  @Field(() => paymentMethodEnum, { nullable: false })
  paymentMethod: paymentMethodEnum;
  @Field(() => String, { nullable: false })
  phone: string;

  @Field(() => [OrderProductResponse], { nullable: false })
  products: OrderProductResponse[];
  @Field(() => Date, { nullable: true })
  restoredAt: Date;
  @Field(() => orderStatusEnum, { nullable: false })
  status: orderStatusEnum;
  @Field(() => Number, { nullable: false })
  subtolal: number;
  @Field(() => Number, { nullable: false })
  total: number;
}

@ObjectType()
export class allOrdersResponse {
  @Field(() => Number, { nullable: true })
  DocCount: number;
  @Field(() => Number, { nullable: true })
  pages: number;
  @Field(() => Number, { nullable: true })
  currentPage: number;
  @Field(() => Number, { nullable: true })
  limit: number;

  @Field(() => [oneOrderResponse], { nullable: false })
  Result: oneOrderResponse[];
}
