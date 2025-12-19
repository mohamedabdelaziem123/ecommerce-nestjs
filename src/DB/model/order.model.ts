import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import {
  ICoupon,
  IOrder,
  IOrderProduct,
  orderStatusEnum,
  paymentMethodEnum,
} from 'src/common';

@Schema({
  timestamps: true,
  strictQuery: true,
})
export class OrderProduct implements IOrderProduct {
  @Prop({ type: Types.ObjectId, required: true, ref: 'Product' })
  product: Types.ObjectId;
  @Prop({ type: Number, required: true })
  quantity: number;
  @Prop({ type: Number, required: true })
  unitPrice: number;
  @Prop({ type: Number, required: true })
  finalPrice: number;
}

@Schema({
  timestamps: true,
  strictQuery: true,
})
export class Order implements IOrder {
  @Prop({ type: [OrderProduct] })
  products: IOrderProduct[];
  @Prop({ type: String, required: false })
  phone: string;
  @Prop({ type: String, required: true })
  address: string;
  @Prop({ type: String, required: false })
  note?: string;
  @Prop({ type: String, required: false })
  cancelReason?: string;
  @Prop({
    type: orderStatusEnum,
    enum: orderStatusEnum,
    required: false,
    default: function () {
      return this.paymentMethod == paymentMethodEnum.card
        ? orderStatusEnum.pending
        : orderStatusEnum.placed;
    },
  })
  status: orderStatusEnum;
  @Prop({ type: paymentMethodEnum, enum: paymentMethodEnum, required: true })
  paymentMethod: paymentMethodEnum;
  @Prop({ type: Number, required: true })
  total: number;
  @Prop({ type: Number, required: false })
  subtolal: number;
  @Prop({ type: Types.ObjectId, required: false, ref: 'Coupon' })
  coupon: Types.ObjectId | ICoupon;
  @Prop({ type: Number, required: false, default: 0 })
  Discount: number;
  @Prop({ type: Date, required: true })
  paidAt: Date;

  @Prop({ type: String, required: false })
  intentId: string;

  @Prop({ type: Date, required: false })
  freezedAt: Date;
  @Prop({ type: Date, required: false })
  restoredAt: Date;

  @Prop({ type: Types.ObjectId, required: true, ref: 'User' })
  createdBy: Types.ObjectId;

  @Prop({ type: Types.ObjectId, required: false, ref: 'User' })
  updatedBy: Types.ObjectId;
}

export const orderSchema = SchemaFactory.createForClass(Order);

orderSchema.pre('save', async function () {
  if (this.isModified('total')) {
    this.subtolal = this.total - this.total * this.Discount;
  }
});

orderSchema.pre(['updateOne', 'findOneAndUpdate'], async function (next) {
  //   const update = this.getUpdate() as UpdateQuery<HOrderDocument>;
  //   if (update.name) {
  //     this.setUpdate({ slug: slugify(update.name), ...update });
  //   }
  const query = this.getQuery();
  if (query.paranoid) {
    this.setQuery({ ...query, freezedAt: { $exists: false } });
  }

  next();
});

orderSchema.pre(['find', 'findOne'], async function (next) {
  const query = this.getQuery();
  if (query.paranoid) {
    this.setQuery({ ...query, freezedAt: { $exists: false } });
  }

  next();
});

export const orderModel = MongooseModule.forFeature([
  { name: Order.name, schema: orderSchema },
]);

export type HOrderDocument = HydratedDocument<Order>;
