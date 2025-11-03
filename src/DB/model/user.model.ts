import {
  MongooseModule,
  Prop,
  Schema,
  SchemaFactory,
  Virtual,
} from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { generateHash } from 'src/common';
import { GenderEnum, providerEnum, RoleEnum } from 'src/common/enums';
import { HOtpDocument } from './otp.model';

@Schema({
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
 
})
export class User {
  @Prop({ type: String, required: true, minLength: 2, maxLength: 25 })
  firstName: string;
  @Prop({ type: String, required: true, minLength: 2, maxLength: 25 })
  lastName: string;

  @Virtual({
    get: function (this:User) {
      return `${this.firstName} ${this.lastName}`;
    },
    set: function (name: string) {
      const [firstName, lastName] = name.trim().split(' ') || [];

      this.set({ firstName, lastName });
    },
    
  })
  username: string;
  @Prop({ type: String, required: true, unique: true })
  email: string;
 
  @Prop({ type: Date, required: false, unique: false })
  confirmedAt: Date;
  @Prop({
    type: String,
    required: function () {
      return this.provider == providerEnum.system ? true : false;
    },
  })
  password: string;
   @Virtual({options:{
  localField:'_id',
  foreignField:'createdBy',
  ref:'Otp',
}, })
   otp:HOtpDocument[];
  
  @Prop({ type: Date, required: false })
  changeCredientialTime: Date;

  @Prop({ type: String, required: false })
  phone: string;
  @Prop({ type: String, required: false })
  address: string;

  @Prop({ type: String, required: false })
  profileImage: string;

  @Prop({ type: String, required: false })
  coverImage: string;

  @Prop({
    type: String,
    enum: providerEnum,
    default: providerEnum.system,
  })
  provider: providerEnum;
  @Prop({ type: String, enum: GenderEnum, default: GenderEnum.male })
  gender: GenderEnum;
  @Prop({ type: String, enum: RoleEnum, default: RoleEnum.user , required: true })
  role: RoleEnum;
}

export const userSchema = SchemaFactory.createForClass(User);

userSchema.pre('save', async function (next) {

  if (this.isModified('password')) {
    this.password = await generateHash({plainText:this.password})
  }

  next();
  
})

userSchema.virtual('otp',{
  localField:'_id',
  foreignField:'createdBy',
  ref:'Otp',
})
export const userModel = MongooseModule.forFeature([
  { name: User.name, schema: userSchema },
]);
export type HUserDocument = HydratedDocument<User>;
