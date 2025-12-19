import { Types } from 'mongoose';
import { otpEnum } from '../enums';
import { IUser } from './user.interface';

export interface IOtp {
  _id?: Types.ObjectId;
  code: string;
  expiredAt: Date;
  type: otpEnum;
  createdBy: Types.ObjectId | IUser;
}
