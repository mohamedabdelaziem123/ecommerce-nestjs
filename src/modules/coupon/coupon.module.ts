import { Module } from '@nestjs/common';
import { CouponService } from './coupon.service';
import { CouponController } from './coupon.controller';
import { CouponRepository } from 'src/DB/repository/coupon.repository';
import { S3Service } from 'src/common';
import { couponModel } from 'src/DB';

@Module({
  imports: [couponModel],
  controllers: [CouponController],
  providers: [CouponService, CouponRepository, S3Service],
})
export class CouponModule {}
