import { Types } from 'mongoose';
import { IUser } from './user.interface';

export interface IToken {
  _id?: Types.ObjectId;
  jwtId: string;
  expiresAt: number;
  createdBy: Types.ObjectId | IUser;
}
