import {
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsPhoneNumber,
  IsString,
} from 'class-validator';
import { Types } from 'mongoose';
import { ICoupon, IOrder, paymentMethodEnum } from 'src/common';

export class CreateOrderDto implements Partial<IOrder> {
  @IsString()
  @IsNotEmpty()
  address: string;

  @IsMongoId()
  @IsOptional()
  coupon: Types.ObjectId | ICoupon;
  @IsString()
  @IsOptional()
  @IsNotEmpty()
  note: string;

  @IsEnum(paymentMethodEnum)
  @IsNotEmpty()
  paymentMethod: paymentMethodEnum;

  @IsPhoneNumber('EG')
  @IsOptional()
  @IsNotEmpty()
  phone: string;
}

export class CreateOrderParamsDto {
  @IsMongoId()
  orderId: Types.ObjectId;
}
