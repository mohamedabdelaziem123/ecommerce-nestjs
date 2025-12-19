import { Field, ID, ObjectType, registerEnumType } from '@nestjs/graphql';
import {  Types } from 'mongoose';
import { GenderEnum, IUser, providerEnum, RoleEnum } from 'src/common';


export class User {}

export class Profile {
  Profile: IUser;
}

registerEnumType(GenderEnum, { name: 'GenderEnum' });
registerEnumType(providerEnum, { name: 'ProviderEnum' });
registerEnumType(RoleEnum, { name: 'RoleEnum' });

@ObjectType()
export class OneUserResponse implements IUser {
  @Field(() => ID, { nullable: true })
  _id?: Types.ObjectId;

  @Field(() => String, { nullable: true })
  address: string;

  @Field(() => Date, { nullable: true })
  changeCredientialTime: Date;

  @Field(() => Date, { nullable: true })
  confirmedAt: Date;

  @Field(() => String, { nullable: true })
  coverImage: string;

  @Field(() => String, { nullable: true })
  email: string;

  @Field(() => String)
  firstName: string;

  @Field(() => GenderEnum)
  gender: GenderEnum;

  @Field(() => String)
  lastName: string;

  @Field(() => String, { nullable: true })
  password: string;

  @Field(() => String, { nullable: true })
  phone: string;

  @Field(() => String, { nullable: true })
  profileImage: string;

  @Field(() => providerEnum)
  provider: providerEnum;

  @Field(() => RoleEnum)
  role: RoleEnum;

  @Field(() => String, { nullable: true })
  username: string;
}
