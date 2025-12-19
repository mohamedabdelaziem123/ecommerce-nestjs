import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types, UpdateQuery } from 'mongoose';
import slugify from 'slugify';
import { couponEnum, ICoupon, IUser } from 'src/common';

@Schema({
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
  strictQuery: true,
})
export class Coupon implements ICoupon {
  @Prop({ type: String, required: true })
  image: string;

  @Prop({
    type: String,
    required: true,
    unique: true,
    minLength: 2,
    maxLength: 50,
  })
  name: string;
  @Prop({ type: String, minLength: 2, maxLength: 60 })
  slug: string;

  @Prop({ type: Date, required: true })
  startDate: Date;

  @Prop({ type: Date, required: true })
  endDate: Date;

  @Prop({ type: Number, required: true })
  discount: number;

  @Prop({ type: Number, default: 1 })
  allowedCounts: number;

  @Prop({
    type: String,
    enum: couponEnum,
    required: true,
  })
  type: couponEnum;

  @Prop({type:[{ type: Types.ObjectId, required: false, ref: 'User' }]})
  usedBy: Types.ObjectId[] | IUser[];

  @Prop({ type: Date, required: false })
  freezedAt: Date;
  @Prop({ type: Date, required: false })
  restoredAt: Date;

  @Prop({ type: Types.ObjectId, required: true, ref: 'User' })
  createdBy: Types.ObjectId;

  @Prop({ type: Types.ObjectId, required: false, ref: 'User' })
  updatedBy: Types.ObjectId;
}

export const couponSchema = SchemaFactory.createForClass(Coupon);

couponSchema.pre('save', async function () {
  if (this.isModified('slug')) {
    this.slug = slugify(this.name);
  }
});

couponSchema.pre(['updateOne', 'findOneAndUpdate'], async function (next) {
  const update = this.getUpdate() as UpdateQuery<HCouponDocument>;
  if (update.name) {
    this.setUpdate({ slug: slugify(update.name), ...update });
  }
  const query = this.getQuery();
  if (query.paranoid) {
    this.setQuery({ ...query, freezedAt: { $exists: false } });
  }

  next();
});

couponSchema.pre(['find', 'findOne'], async function (next) {
  const query = this.getQuery();
  if (query.paranoid) {
    this.setQuery({ ...query, freezedAt: { $exists: false } });
  }

  next();
});

export const couponModel = MongooseModule.forFeature([
  { name: Coupon.name, schema: couponSchema },
]);

export type HCouponDocument = HydratedDocument<Coupon>;
