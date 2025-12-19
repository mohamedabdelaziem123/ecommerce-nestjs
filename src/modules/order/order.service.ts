import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import {
  couponEnum,
  GetAllDto,
  GetAllGqlDto,
  GetAllResponse,
  IOrder,
  IOrderProduct,
  IUser,
  orderStatusEnum,
  paymentMethodEnum,
} from 'src/common';
import {
  HCouponDocument,
  HProductDocument,
  HUserDocument,
  ProductRepository,
} from 'src/DB';
import { CartRepository } from 'src/DB/repository/cart.repository';
import { OrderRepository } from 'src/DB/repository/order.repository';
import { CouponRepository } from 'src/DB/repository/coupon.repository';
import { Types } from 'mongoose';
import { CartService } from '../cart/cart.service';
import { randomUUID } from 'crypto';
import { PaymentService } from 'src/common/services/payment.service';
import Stripe from 'stripe';
import type { Request } from 'express';
import { RealTimeGateway } from '../gateway/gateway';

@Injectable()
export class OrderService {
  constructor(
    private readonly cartRepository: CartRepository,
    private readonly orderRepository: OrderRepository,
    private readonly couponRepository: CouponRepository,
    private readonly productRepository: ProductRepository,
    private readonly cartService: CartService,
    private readonly paymentService: PaymentService,
    private readonly realTimeGateway: RealTimeGateway,
  ) {}
  async create(
    createOrderDto: CreateOrderDto,
    user: HUserDocument,
  ): Promise<IOrder> {
    const Cart = await this.cartRepository.findOne({
      filter: { createdBy: user._id },
      options: { populate: [{ path: 'items.product' }] },
    });

    if (!Cart?.items.length) {
      throw new NotFoundException('cart is empty');
    }

    let total: number = 0;
    let Discount: number = 0;
    let coupon: HCouponDocument | undefined | null;
    if (createOrderDto.coupon) {
      coupon = await this.couponRepository.findOne({
        filter: {
          _id: createOrderDto.coupon,
          startDate: { $lte: new Date() },
          endDate: { $gte: new Date() },
        },
      });

      if (
        !coupon ||
        coupon.allowedCounts <=
          coupon.usedBy.filter(
            (couponUser) => couponUser._id?.toString() == user._id.toString(),
          ).length
      ) {
        throw new BadRequestException(
          'in-valid coupon or you have exceeded the limit for this coupon',
        );
      }

      Discount =
        coupon?.type == couponEnum.percent
          ? coupon.discount / 100
          : coupon?.discount / total;
    }

    let products: IOrderProduct[] = [];
    for (const cartProduct of Cart.items) {
      const orderedProduct = await this.productRepository.findOne({
        filter: {
          _id: cartProduct.product._id,
          stock: { $gte: cartProduct.quantity },
        },
      });

      if (!orderedProduct) {
        throw new BadRequestException(
          `not enough stock for this product ${cartProduct.product._id} `,
        );
      }

      const finalPrice = orderedProduct?.salePrice * cartProduct.quantity;

      products.push({
        ...cartProduct,
        unitPrice: orderedProduct.salePrice,
        finalPrice,
      });

      total += finalPrice;
    }

    const [Order] = await this.orderRepository.create({
      data: [
        {
          ...createOrderDto,
          paidAt: new Date(),
          Discount,
          total,
          coupon: coupon?._id,
          products,
          createdBy: user._id,
        },
      ],
    });

    if (!Order) {
      throw new BadRequestException('fail to create the order');
    }

    if (coupon) {
      coupon.usedBy.push(user._id as IUser & Types.ObjectId);
      await coupon.save();
    }

    const updatedStock: { productId: Types.ObjectId; stock: number }[] = [];
    for (const cartProduct of Cart.items) {
      const updatedStockProduct = await this.productRepository.findOneAndUpdate(
        {
          filter: { _id: cartProduct.product._id },
          update: {
            $inc: {
              _v: 1,
              soldItems: cartProduct.quantity,
              stock: -cartProduct.quantity,
            },
          },
        },
      );

      if (!updatedStockProduct) {
        throw new BadRequestException(
          `error updating stock after order placed`,
        );
      }
      updatedStock.push({
        productId: updatedStockProduct._id,
        stock: updatedStockProduct.stock,
      });
    }

    this.realTimeGateway.changeStock(updatedStock);

    await this.cartService.clearCart(user);

    return Order;
  }

  async cancle(orderId: Types.ObjectId, user: HUserDocument): Promise<IOrder> {
    const Order = await this.orderRepository.findOneAndUpdate({
      filter: {
        _id: orderId,
        paymentMethod: paymentMethodEnum.card,
        status: { $nin: [orderStatusEnum.canceled, orderStatusEnum.delivered] },
      },
      update: {
        /*$unset: { paidAt: true } , */ status: orderStatusEnum.canceled,
      },
    });

    if (!Order) {
      throw new NotFoundException('fail to find the order');
    }

    await this.paymentService.Refund(Order.intentId);

    for (const cartProduct of Order.products) {
      const updatedStockProduct = await this.productRepository.updateOne({
        filter: { _id: cartProduct.product._id },
        update: {
          $inc: {
            _v: 1,
            soldItems: -cartProduct.quantity,
            stock: cartProduct.quantity,
          },
        },
      });

      if (!updatedStockProduct) {
        throw new BadRequestException(
          `error updating stock after order cancled`,
        );
      }
    }

    if (Order.coupon) {
      await this.couponRepository.updateOne({
        filter: { _id: Order.coupon },
        update: { $pull: { usedBy: Order.createdBy } },
      });
    }

    return Order;
  }

  async checkOut(
    orderId: Types.ObjectId,
    user: HUserDocument,
  ): Promise<string> {
    const Order = await this.orderRepository.findOne({
      filter: {
        _id: orderId,
        paymentMethod: paymentMethodEnum.card,
        status: orderStatusEnum.pending,
        createdBy: user._id,
      },
      options: { populate: [{ path: 'products.product' }] },
    });

    if (!Order) {
      throw new NotFoundException('order not found');
    }

    let discounts: Stripe.Checkout.SessionCreateParams.Discount[] | undefined =
      [];

    if (Order.Discount) {
      const { id } = await this.paymentService.createCoupon({
        percent_off: Order.Discount * 100,
        currency: 'egp',
        duration: 'once',
      });

      discounts.push({ coupon: id });
    }

    const session = await this.paymentService.checkOutSession({
      customer_email: user.email,
      metadata: { orderId: orderId.toString() },
      discounts,
      line_items: Order.products.map((product) => ({
        quantity: product.quantity,
        price_data: {
          currency: 'egp',
          product_data: { name: (product.product as HProductDocument).name },
          unit_amount: product.unitPrice * 100,
        },
      })),
    });
    const paymentMethod = await this.paymentService.createpaymentMethod({
      type: 'card',
      card: { token: 'tok_visa' },
    });

    const Intent = await this.paymentService.createpaymentIntent({
      amount: Order.subtolal * 100,
      currency: 'egp',
      automatic_payment_methods: { enabled: true, allow_redirects: 'never' },
      payment_method: paymentMethod.id,
    });

    Order.intentId = Intent.id;

    await Order.save();

    return session.url as string;
  }

  async webhook(req: Request): Promise<void> {
    const event = await this.paymentService.webhooks(req);

    const { orderId } = event.data.object.metadata as { orderId: string };

    const Order = await this.orderRepository.findOneAndUpdate({
      filter: {
        _id: orderId,
        paymentMethod: paymentMethodEnum.card,
        status: orderStatusEnum.pending,
      },
      update: { paidAt: new Date(), status: orderStatusEnum.placed },
    });

    if (!Order) {
      throw new NotFoundException('fail to find the order');
    }

    await this.paymentService.confirmIntent(Order.intentId);
  }

  async findAll(
    data: GetAllGqlDto = {},
    archive?: boolean,
  ): Promise<GetAllResponse<IOrder>> {

    const { page, size, search } = data
    const allOrders = await this.orderRepository.paginate({
      filter: {
        ...(search
          ? {
              $or: [
                { name: { $regex: search, $options: 'i' } },
                { slug: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
              ],
            }
          : {}),
        ...(archive ? { paranoid: false, freezedAt: { $exists: true } } : {}),
      },
      size,
      page,
      options: { populate: [{ path: 'createdBy' }] },
    });

    return allOrders;
  }

  findOne(id: number) {
    return `This action returns a #${id} order`;
  }

  update(id: number, updateOrderDto: UpdateOrderDto) {
    return `This action updates a #${id} order`;
  }

  remove(id: number) {
    return `This action removes a #${id} order`;
  }
}
