import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  UsePipes,
  ValidationPipe,
  Res,
  Patch,
} from '@nestjs/common';
import { CartService } from './cart.service';
import { CreateCartDto } from './dto/create-cart.dto';
import {
  removeFromCartDto,
  removeItemsFromCartDto,
} from './dto/update-cart.dto';
import { Auth, IResponse, RoleEnum, successResponse, User } from 'src/common';
import { type HUserDocument } from 'src/DB';
import { type Response } from 'express';
import { Cart } from './entities/cart.entity';

@Auth([RoleEnum.user])
@UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Post('/')
  async create(
    @Body() createCartDto: CreateCartDto,
    @User() user: HUserDocument,
    @Res({ passthrough: true }) res: Response,
  ): Promise<IResponse<Cart>> {
    const { status, Cart } = await this.cartService.create(createCartDto, user);

    res.status(status);
    return successResponse<Cart>({ status, data: { Cart } });
  }

  @Get('/')
  async getCart(@User() user: HUserDocument): Promise<IResponse<Cart>> {
    const Cart = await this.cartService.getCart(user);

    return successResponse<Cart>({ data: { Cart } });
  }

  @Patch('/remove')
  async removeFromCart(
    @Body() { productId }: removeFromCartDto,
    @User() user: HUserDocument,
  ): Promise<IResponse<Cart>> {
    const Cart = await this.cartService.removeFromCart(productId, user);

    return successResponse<Cart>({ data: { Cart } });
  }

  @Patch('/remove-Items')
  async removeItemsFromCart(
    @Body() { productIds }: removeItemsFromCartDto,
    @User() user: HUserDocument,
  ): Promise<IResponse<Cart>> {
    const Cart = await this.cartService.removeItemsFromCart(productIds, user);

    return successResponse<Cart>({ data: { Cart } });
  }

  @Delete('/clear')
  async clearCart(@User() user: HUserDocument): Promise<IResponse> {
    await this.cartService.clearCart(user);

    return successResponse({message:'cart cleared successfully'});
  }
}
