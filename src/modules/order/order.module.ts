import { Module } from '@nestjs/common';
import { OrderService } from './order.service';
import { OrderController } from './order.controller';
import {
  cartModel,
  couponModel,
  orderModel,
  productModel,
  ProductRepository,
} from 'src/DB';
import { OrderRepository } from 'src/DB/repository/order.repository';
import { CartRepository } from 'src/DB/repository/cart.repository';
import { CouponRepository } from 'src/DB/repository/coupon.repository';
import { CartService } from '../cart/cart.service';
import { PaymentService } from 'src/common/services/payment.service';
import { GatewayModule } from '../gateway/gateway.module';

@Module({
  imports: [cartModel, orderModel, couponModel, productModel, GatewayModule],
  controllers: [OrderController],
  providers: [
    OrderService,
    OrderRepository,
    CartRepository,
    CouponRepository,
    ProductRepository,
    CartService,
    PaymentService,
    // RealTimeGateway
  ],
  exports: [OrderService],
})
export class OrderModule {}
