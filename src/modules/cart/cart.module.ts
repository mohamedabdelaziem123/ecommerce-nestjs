import { Module } from '@nestjs/common';
import { CartService } from './cart.service';
import { CartController } from './cart.controller';
import { cartModel, productModel, ProductRepository } from 'src/DB';
import { CartRepository } from 'src/DB/repository/cart.repository';

@Module({
  imports: [cartModel, productModel],
  controllers: [CartController],
  providers: [CartService, CartRepository, ProductRepository],
})
export class CartModule {}
