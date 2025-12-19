import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types, UpdateQuery } from 'mongoose';
import slugify from 'slugify';
import { IBrand, ICategory, IProduct } from 'src/common';


@Schema({
  timestamps: true,
  strictQuery: true,
})
export class Product implements IProduct {
  @Prop({
    type: String,
    required: true,
    unique: false,
    minLength: 2,
    maxLength: 30,
  })
  name: string;
  @Prop({ type: String, minLength: 2, maxLength: 60 })
  slug: string;
  @Prop({ type: String, required: true })
  assetFolderId: string;
  @Prop({ type: String, required: true, minLength: 50, maxLength: 5000 })
  description: string;

  @Prop({
    type: Types.ObjectId,
    ref: 'Brand',
    required: true,
  })
  brandId: Types.ObjectId | IBrand;

  @Prop({
    type: Types.ObjectId,
    ref: 'Category',
    required: true,
  })
  categoryId: Types.ObjectId | ICategory;

  @Prop({
    type: Number,
    required: true,
    default: 0,
  })
  discountPercent: number;
  @Prop({
    type: Number,
    required: true,
  })
  originalPrice: number;

  @Prop({
    type: Number,
    required: true,
    default: 0,
  })
  soldItems: number;
  @Prop({
    type: Number,
    required: true,
  })
  stock: number;
  @Prop({ type: [String], required: true })
  images: string[];

  @Prop({
    type: Number,
    required: true,
  })
  salePrice: number;

  @Prop({ type: Date, required: false })
  freezedAt: Date;
  @Prop({ type: Date, required: false })
  restoredAt: Date;

  @Prop({ type: Types.ObjectId, required: true, ref: 'User' })
  createdBy: Types.ObjectId;

  @Prop({ type: Types.ObjectId, required: false, ref: 'User' })
  updatedBy: Types.ObjectId;
}

export const productSchema = SchemaFactory.createForClass(Product);

productSchema.pre('save', async function () {
  if (this.isModified('slug')) {
    this.slug = slugify(this.name);
  }
});

productSchema.pre(['updateOne', 'findOneAndUpdate'], async function (next) {
  const update = this.getUpdate() as UpdateQuery<HProductDocument>;
  if (update.name) {
    this.setUpdate({ slug: slugify(update.name), ...update });
  }
  const query = this.getQuery();
  if (query.paranoid) {
    this.setQuery({ ...query, freezedAt: { $exists: false } });
  }

  next();
});

productSchema.pre(['find', 'findOne'], async function (next) {
  const query = this.getQuery();
  if (query.paranoid) {
    this.setQuery({ ...query, freezedAt: { $exists: false } });
  }

  next();
});

export const productModel = MongooseModule.forFeature([
  { name: Product.name, schema: productSchema },
]);

export type HProductDocument = HydratedDocument<Product>;
