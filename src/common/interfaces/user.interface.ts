import { HOtpDocument } from 'src/DB/model/otp.model';
import { GenderEnum, providerEnum, RoleEnum } from '../enums';
import { Types } from 'mongoose';

export interface IUser {
  _id?: Types.ObjectId;
  firstName: string;
  lastName: string;
  email: string;

  username?: string;

  password?: string;

  confirmedAt?: Date;
  changeCredientialTime?: Date;
  phone?: string;
  address?: string;
  profileImage?: string;
  coverImage?: string;

  provider: providerEnum;
  gender: GenderEnum;
  role: RoleEnum;

  // Virtual Populate
  otp?: HOtpDocument[];
}
