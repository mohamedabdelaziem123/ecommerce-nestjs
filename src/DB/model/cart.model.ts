import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types, UpdateQuery } from 'mongoose';
import slugify from 'slugify';
import { ICart, ICartProduct, IProduct } from 'src/common';

@Schema({
  timestamps: true,
})
export class CartProduct implements ICartProduct {
  @Prop({
    type: Types.ObjectId,
    ref: 'Product',
    required: true,
    unique: true,
  })
  product: Types.ObjectId | IProduct;

  @Prop({ type: Number, required: true, default: 0 })
  quantity: number;
}

@Schema({
  timestamps: true,
  strictQuery: true,
})
export class Cart implements ICart {
  @Prop({ type: [CartProduct], required: true })
  items: ICartProduct[];

  @Prop({ type: Date, required: false })
  freezedAt: Date;
  @Prop({ type: Date, required: false })
  restoredAt: Date;

  @Prop({ type: Types.ObjectId, required: true, ref: 'User', unique: true })
  createdBy: Types.ObjectId;

  @Prop({ type: Types.ObjectId, required: false, ref: 'User' })
  updatedBy: Types.ObjectId;
}

export const cartSchema = SchemaFactory.createForClass(Cart);

cartSchema.pre(['updateOne', 'findOneAndUpdate'], async function (next) {
  const query = this.getQuery();
  if (query.paranoid) {
    this.setQuery({ ...query, freezedAt: { $exists: false } });
  }

  next();
});

cartSchema.pre(['find', 'findOne'], async function (next) {
  const query = this.getQuery();
  if (query.paranoid) {
    this.setQuery({ ...query, freezedAt: { $exists: false } });
  }

  next();
});

export const cartModel = MongooseModule.forFeature([
  { name: Cart.name, schema: cartSchema },
]);

export type HCartDocument = HydratedDocument<Cart>;
