import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types, UpdateQuery } from 'mongoose';
import slugify from 'slugify';
import { IBrand } from 'src/common';
import { ICategory } from 'src/common';

@Schema({
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
  strictQuery: true,
})
export class Category implements ICategory {
  @Prop({ type: String, required: true })
  image: string;

  @Prop({
    type: String,
    required: true,
    unique: true,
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
  type: [{ type: Types.ObjectId, ref: 'Brand' }],
  required: false 
})
brands?: Types.ObjectId[] | IBrand[];

  @Prop({ type: Date, required: false })
  freezedAt: Date;
  @Prop({ type: Date, required: false })
  restoredAt: Date;

  @Prop({ type: Types.ObjectId, required: true, ref: 'User' })
  createdBy: Types.ObjectId;

  @Prop({ type: Types.ObjectId, required: false, ref: 'User' })
  updatedBy: Types.ObjectId;
}

export const categorySchema = SchemaFactory.createForClass(Category);

categorySchema.pre('save', async function () {
  if (this.isModified('slug')) {
    this.slug = slugify(this.name);
  }
});

categorySchema.pre(['updateOne', 'findOneAndUpdate'], async function (next) {
  const update = this.getUpdate() as UpdateQuery<HCategoryDocument>;
  if (update.name) {
    this.setUpdate({ slug: slugify(update.name), ...update });
  }
  const query = this.getQuery();
  if (query.paranoid) {
    this.setQuery({ ...query, freezedAt: { $exists: false } });
  }

  next();
});

categorySchema.pre(['find', 'findOne'], async function (next) {
  const query = this.getQuery();
  if (query.paranoid) {
    this.setQuery({ ...query, freezedAt: { $exists: false } });
  }

  next();
});

export const categoryModel = MongooseModule.forFeature([
  { name: Category.name, schema: categorySchema },
]);

export type HCategoryDocument = HydratedDocument<Category>;
