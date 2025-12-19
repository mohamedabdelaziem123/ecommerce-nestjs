import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { IToken } from 'src/common/interfaces/token.interface';

@Schema({
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
})
export class Token implements IToken {
  @Prop({ type: String, required: true, unique: true })
  jwtId: string;
  @Prop({ type: Number, required: true, unique: true })
  expiresAt: number;
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  createdBy: Types.ObjectId;
}

export const tokenSchema = SchemaFactory.createForClass(Token);

//tokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const tokenModel = MongooseModule.forFeature([
  { name: Token.name, schema: tokenSchema },
]);

export type HTokenDocument = HydratedDocument<Token>;
