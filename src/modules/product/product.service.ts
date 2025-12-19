import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import {
  UpdateProductDto,
  UpdateProductParamsDto,
} from './dto/update-product.dto';
import {
  BrandRepository,
  CategoryRepository,
  HProductDocument,
  HUserDocument,
  ProductRepository,
  UserRepository,
} from 'src/DB';
import {
  folderEnum,
  GetAllDto,
  GetAllResponse,
  ICategory,
  IProduct,
  S3Service,
  storageEnum,
} from 'src/common';
import { Product } from './entities/product.entity';
import { randomUUID } from 'node:crypto';
import { Query, Types, UpdateResult } from 'mongoose';

@Injectable()
export class ProductService {
  constructor(
    private readonly brandRepository: BrandRepository,
    private readonly categoryRepository: CategoryRepository,
    private readonly productRepository: ProductRepository,
    private readonly userRepository: UserRepository,
    private readonly s3Service: S3Service,
  ) {}

  async addToWishlist(
    productId: Types.ObjectId,
    user: HUserDocument,
  ): Promise<IProduct> {
    const Product = await this.productRepository.findOne({
      filter: {
        _id: productId,
      },
    });

    if (!Product) {
      throw new NotFoundException('fail to find a product match');
    }

    const updatedUser = await this.userRepository.updateOne({
      filter: { _id: user._id },
      update: {
        $addToSet: { wishlist: Product._id },
      },
    });

    if (!updatedUser.modifiedCount) {
      throw new BadRequestException('fail to add product to wishlist ');
    }

    return Product;
  }

  async removeFromWishlist(productId: Types.ObjectId, user: HUserDocument) {
    const updatedUser = await this.userRepository.updateOne({
      filter: { _id: user._id },
      update: {
        $pull: {
          wishlist: Types.ObjectId.createFromHexString(
            productId as unknown as string,
          ),
        },
      },
    });

    if (!updatedUser.modifiedCount) {
      throw new BadRequestException('fail to remove product from wishlist ');
    }

    return 'done';
  }
  async create(
    createProduct: CreateProductDto,
    files: Express.Multer.File[],
    user: HUserDocument,
  ): Promise<HProductDocument> {
    const {
      name,
      brandId,
      categoryId,
      discountPercent,
      stock,
      originalPrice,
      description,
    } = createProduct;

    const category = await this.categoryRepository.findOne({
      filter: { _id: categoryId },
    });

    if (!category) {
      throw new NotFoundException('fail to find a category match');
    }

    const brand = await this.brandRepository.findOne({
      filter: { _id: brandId },
    });

    if (!brand) {
      throw new NotFoundException('fail to find a brand match');
    }

    const assetFolderId = randomUUID();

    const images = await this.s3Service.uploadFiles({
      files,
      path: `${folderEnum.Category}/${category.assetFolderId}/${folderEnum.Product}/${assetFolderId}`,
      storage: storageEnum.disk,
    });

    const [Product] = await this.productRepository.create({
      data: [
        {
          images,
          name,
          assetFolderId,
          brandId: brand._id,
          categoryId: category._id,
          discountPercent,
          stock,
          originalPrice,
          description,
          salePrice: originalPrice - originalPrice * (discountPercent / 100),
          createdBy: user._id,
        },
      ],
    });

    if (!Product) {
      await this.s3Service.deleteFiles({ Keys: images });
      throw new BadRequestException('fail to create the Product');
    }

    return Product;
  }

  async update(
    productId: Types.ObjectId,
    updateProductDto: UpdateProductDto,
    user: HUserDocument,
  ) {
    const { brandId, categoryId, discountPercent, originalPrice } =
      updateProductDto;

    const product = await this.productRepository.findOne({
      filter: { _id: productId },
    });

    if (!product) {
      throw new NotFoundException('fail to find a product match');
    }

    if (categoryId) {
      const category = await this.categoryRepository.findOne({
        filter: { _id: categoryId },
      });

      if (!category) {
        throw new NotFoundException('fail to find a category match');
      }
      updateProductDto.categoryId = category._id;
    }

    if (brandId) {
      const brand = await this.brandRepository.findOne({
        filter: { _id: brandId },
      });

      if (!brand) {
        throw new NotFoundException('fail to find a brand match');
      }
      updateProductDto.brandId = brand._id;
    }

    let salePrice: number | undefined;
    if (originalPrice || discountPercent) {
      const newDiscountPercent: number =
        discountPercent || product.discountPercent;
      const newOriginalPrice: number = originalPrice || product.originalPrice;

      salePrice =
        newOriginalPrice - newOriginalPrice * (newDiscountPercent / 100);
    }

    const updatedProduct = await this.productRepository.findOneAndUpdate({
      filter: {
        _id: productId,
      },

      update: {
        ...updateProductDto,
        salePrice,
        updatedBy: user._id,
      },
    });

    if (!updatedProduct) {
      throw new BadRequestException('fail to update the Product');
    }

    return updatedProduct;
  }

  async updateAttachment(
    productId: Types.ObjectId,
    updateProductDto: UpdateProductDto,
    user: HUserDocument,
    files?: Express.Multer.File[],
  ): Promise<HProductDocument> {
    const { removedImages } = updateProductDto;
    const product = await this.productRepository.findOne({
      filter: { _id: productId },
      options: {
        populate: [{ path: 'categoryId' }],
      },
    });

    if (!product) {
      throw new NotFoundException('fail to find a product match');
    }

    let images: string[] = [];

    if (files?.length) {
      images = await this.s3Service.uploadFiles({
        files,
        path: `${folderEnum.Category}/${(product.categoryId as ICategory).assetFolderId}/${folderEnum.Product}/${product.assetFolderId}`,
      });
    }

    const removeImages = [...(new Set(removedImages) || [])];

    const updatedProduct = await this.productRepository.findOneAndUpdate({
      filter: { _id: productId, paranoid: true },
      update: [
        { $set: { updatedBy: user._id } },
        {
          $set: {
            images: {
              $setUnion: [
                {
                  $setDifference: ['$images', removeImages],
                },

                images,
              ],
            },
          },
        },
      ],
    });

    if (!updatedProduct) {
      if (files?.length) {
        await this.s3Service.deleteFiles({ Keys: images });
      }
      throw new BadRequestException('fail to update Category image');
    }
    await this.s3Service.deleteFiles({ Keys: removeImages as string[] });

    return updatedProduct;
  }

  async freeze(
    productId: Types.ObjectId,
    user: HUserDocument,
  ): Promise<string> {
    const freezedproduct = await this.productRepository.findOneAndUpdate({
      filter: { _id: productId, paranoid: true },
      update: {
        freezedAt: new Date(),
        $unset: { restoredAt: true },
        updatedBy: user._id,
      },
    });

    if (!freezedproduct) {
      throw new BadRequestException('fail to freeze the product');
    }

    return 'Done';
  }

  async restore(
    productId: Types.ObjectId,
    user: HUserDocument,
  ): Promise<HProductDocument> {
    const restoredproduct = await this.productRepository.findOneAndUpdate({
      filter: {
        _id: productId,
        paranoid: false,
        freezedAt: { $exists: true },
      },
      update: {
        restoredAt: new Date(),
        $unset: { freezedAt: true },
        updatedBy: user._id,
      },
    });

    if (!restoredproduct) {
      throw new BadRequestException('fail to restore the product');
    }

    return restoredproduct;
  }

  async delete(productId: Types.ObjectId): Promise<string> {
    const deletedproduct = await this.productRepository.findOneAndDelete({
      filter: {
        _id: productId,
        paranoid: false,
        freezedAt: { $exists: true },
      },
    });

    if (!deletedproduct) {
      throw new BadRequestException(
        'fail to delete the product or its not freezed',
      );
    }

    this.s3Service.deleteFiles({ Keys: deletedproduct.images });

    return 'Done';
  }

  async findAll(
    { page, size, search }: GetAllDto,
    archive?: boolean,
  ): Promise<GetAllResponse<IProduct>> {
    const allproducts = await this.productRepository.paginate({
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
    });

    return allproducts;
  }

  async findOne(
    productId: Types.ObjectId,
    archive?: boolean,
  ): Promise<Product> {
    const Product = await this.productRepository.findOne({
      filter: {
        _id: productId,
        ...(archive
          ? { paranoid: false, freezedAt: { $exists: true } }
          : { freezedAt: { $exists: false } }),
      },
    });

    if (!Product) {
      throw new NotFoundException('fail to find a match');
    }

    return { Product };
  }
}
