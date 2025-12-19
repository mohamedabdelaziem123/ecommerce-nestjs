import { Type } from 'class-transformer';
import {
  IsDate,
  IsDateString,
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { Types } from 'mongoose';
import { couponEnum, ICoupon, IUser } from 'src/common';

export class CreateCouponDto implements Partial<ICoupon> {
  @IsString()
  @IsNotEmpty()
  name: string;
  @Type(() => Number)
  @IsOptional()
  @IsNumber()
  allowedCounts: number;

  @IsDateString()
  endDate: Date;
  @IsDateString()
  startDate: Date;
  @Type(() => Number)
  @IsNumber()
  discount: number;

  @IsEnum(couponEnum)
  @IsNotEmpty()
  type: couponEnum;
}
