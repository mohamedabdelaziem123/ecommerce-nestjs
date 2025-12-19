import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UsePipes,
  ValidationPipe,
  Req,
} from '@nestjs/common';
import { OrderService } from './order.service';
import { CreateOrderDto, CreateOrderParamsDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { Auth, IResponse, RoleEnum, successResponse, User } from 'src/common';
import { type HUserDocument } from 'src/DB';
import { checkOutSession, Order } from './entities/order.entity';
import type { Request } from 'express';

@UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
@Controller('order')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Auth([RoleEnum.user])
  @Post('/')
  async create(
    @Body() createOrderDto: CreateOrderDto,
    @User() user: HUserDocument,
  ): Promise<IResponse<Order>> {
    const Order = await this.orderService.create(createOrderDto, user);

    return successResponse<Order>({ data: { Order } });
  }

  @Post('/webhook')
  async webhook(@Req() req: Request): Promise<void> {
    await this.orderService.webhook(req);
  }

  @Auth([RoleEnum.user])
  @Post('/:orderId')
  async checkOut(
    @Param() { orderId }: CreateOrderParamsDto,
    @User() user: HUserDocument,
  ): Promise<IResponse<checkOutSession>> {
    const sessionURL = await this.orderService.checkOut(orderId, user);

    return successResponse<checkOutSession>({
      status: 201,
      data: { sessionURL },
    });
  }

  @Auth([RoleEnum.admin, RoleEnum.superAdmin, RoleEnum.user])
  @Patch('/:orderId/cancle')
  async cancle(
    @Param() { orderId }: CreateOrderParamsDto,
    @User() user: HUserDocument,
  ): Promise<IResponse<Order>> {
    const Order = await this.orderService.cancle(orderId, user);

    return successResponse<Order>({
      status: 201,
      data: { Order },
    });
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.orderService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateOrderDto: UpdateOrderDto) {
    return this.orderService.update(+id, updateOrderDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.orderService.remove(+id);
  }
}
