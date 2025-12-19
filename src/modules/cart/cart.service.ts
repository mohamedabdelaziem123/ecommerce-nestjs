import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateCartDto } from './dto/create-cart.dto';
import { type HUserDocument, ProductRepository } from 'src/DB';
import { CartRepository } from 'src/DB/repository/cart.repository';
import { ICart } from 'src/common';
import { Types } from 'mongoose';
import { UpdateCartDto } from './dto/update-cart.dto';

@Injectable()
export class CartService {
  constructor(
    private readonly productRepository: ProductRepository,
    private readonly cartRepository: CartRepository,
  ) {}
  async create(
    createCartDto: CreateCartDto,
    user: HUserDocument,
  ): Promise<{ status: number; Cart: ICart }> {
    const Product = await this.productRepository.findOne({
      filter: {
        _id: createCartDto.productId,
        stock: { $gte: createCartDto.quantity },
      },
    });

    if (!Product) {
      throw new NotFoundException('fail to find a product match or not enough stock');
    }

    const Cart = await this.cartRepository.findOne({
      filter: { createdBy: user._id },
    });

    if (!Cart) {
      const [newCart] = await this.cartRepository.create({
        data: [
          {
            createdBy: user._id,
            items: [
              {
                product: Product._id,
                quantity: createCartDto.quantity,
              },
            ],
          },
        ],
      });

      if (!newCart) {
        throw new BadRequestException('fail to create the cart');
      }

      return { status: 201, Cart: newCart };
    }

    const isProductInCart = Cart.items.find(
      (item) => item.product == createCartDto.productId,
    );

    if (isProductInCart) {
      isProductInCart.quantity = createCartDto.quantity;
    } else {
      Cart.items.push({
        product: Product._id,
        quantity: createCartDto.quantity,
      });
    }

    await Cart.save();

    return { status: 200, Cart };
  }

  async removeFromCart(
    productId: Types.ObjectId,
    user: HUserDocument,
  ): Promise<ICart> {
    const Cart = await this.cartRepository.findOneAndUpdate({
      filter: { createdBy: user._id },
      update: { $pull: { items: { product: productId } } },
    });

    if (!Cart) throw new NotFoundException('Cart Not found');

    return Cart;
  }

  async removeItemsFromCart(
    productIds: Types.ObjectId[],
    user: HUserDocument,
  ): Promise<ICart> {
    const Cart = await this.cartRepository.findOneAndUpdate({
      filter: { createdBy: user._id },
      update: {
        $pull: {
          items: {
            product: {
              $in: productIds.map((productId) => {
                return Types.ObjectId.createFromHexString(
                  productId as unknown as string,
                );
              }),
            },
          },
        },
      },
    });

    if (!Cart) throw new NotFoundException('Cart Not found');

    return Cart;
  }

  async getCart(user: HUserDocument): Promise<ICart> {
    const Cart = await this.cartRepository.findOne({
      filter: { createdBy: user._id },
      options: { populate: [{ path: 'items.product' }] },
    });

    if (!Cart) {
      throw new NotFoundException('fail to find a Cart match');
    }

    return Cart;
  }

  async clearCart(user: HUserDocument): Promise<string> {
    const Cart = await this.cartRepository.deleteOne({
      filter: { createdBy: user._id },
    });

    if (!Cart.deletedCount) {
      throw new NotFoundException('fail to clear the Cart ');
    }
    return `Done`;
  }
}
