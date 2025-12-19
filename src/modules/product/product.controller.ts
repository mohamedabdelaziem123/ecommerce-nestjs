import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ValidationPipe,
  UsePipes,
  ParseFilePipe,
  UseInterceptors,
  UploadedFiles,
  Query,
  Inject,
} from '@nestjs/common';
import { ProductService } from './product.service';
import { CreateProductDto } from './dto/create-product.dto';
import {
  UpdateProductDto,
  UpdateProductParamsDto,
} from './dto/update-product.dto';
import {
  Auth,
  cloudUpload,
  GetAllDto,
  GetAllResponse,
  IProduct,
  IResponse,
  storageEnum,
  successResponse,
  Ttl,
  User,
  validFilesFormat,
} from 'src/common';
import type { HUserDocument } from 'src/DB';
import { FilesInterceptor } from '@nestjs/platform-express';
import { ProductEndpoint } from './product.authorization';
import { Product } from './entities/product.entity';
import { RedisCacheInterceptor } from 'src/common/interceptors';
import { type RedisClientType } from 'redis';

@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
  }),
)
@Controller('product')
export class ProductController {
  constructor(
    //@Inject('REDIS_CLIENT') private readonly redisClient: RedisClientType,
    private readonly productService: ProductService,
  ) {}

  // @Get('/')
  // async testRedis() {
  //   await this.redisClient.set('hello', 'world', { EX: 10 }); // expires in 10s  // PX for ms
  //   const value = await this.redisClient.get('hello');
  //   return value;
  // }

  @UseInterceptors(
    FilesInterceptor(
      'product-images',
      3,
      cloudUpload({
        fileValidation: validFilesFormat.image,
        sizeMB: 10,
        storageType: storageEnum.disk,
      }),
    ),
  )
  @Auth(ProductEndpoint.create)
  @Post('/')
  async create(
    @Body() createProductDto: CreateProductDto,
    @UploadedFiles(ParseFilePipe)
    files: Express.Multer.File[],
    @User() user: HUserDocument,
  ): Promise<IResponse<Product>> {
    const Product = await this.productService.create(
      createProductDto,
      files,
      user,
    );

    return successResponse<Product>({ status: 201, data: { Product } });
  }

  @Auth(ProductEndpoint.create)
  @UseInterceptors(
    FilesInterceptor(
      'product-images',
      1,
      cloudUpload({
        fileValidation: validFilesFormat.image,
        storageType: storageEnum.disk,
      }),
    ),
  )
  @Patch(':productId/attachment')
  async updateAttachment(
    @Param() { productId }: UpdateProductParamsDto,
    @Body() updateProductDto: UpdateProductDto,
    @User() user: HUserDocument,
    @UploadedFiles(new ParseFilePipe({ fileIsRequired: false }))
    files?: Express.Multer.File[],
  ): Promise<IResponse<Product>> {
    const Product = await this.productService.updateAttachment(
      productId,
      updateProductDto,
      user,
      files,
    );

    return successResponse<Product>({ data: { Product } });
  }

  @Auth(ProductEndpoint.create)
  @Patch(':productId/update')
  async update(
    @Param() { productId }: UpdateProductParamsDto,
    @Body() updateProductDto: UpdateProductDto,
    @User() user: HUserDocument,
  ): Promise<IResponse<Product>> {
    console.log(updateProductDto);

    const Product = await this.productService.update(
      productId,
      updateProductDto,
      user,
    );

    return successResponse<Product>({ data: { Product } });
  }

  @Auth(ProductEndpoint.create)
  @Delete(':productId/freeze')
  async freeze(
    @Param() { productId }: UpdateProductParamsDto,
    @User() user: HUserDocument,
  ): Promise<IResponse> {
    await this.productService.freeze(productId, user);

    return successResponse({ message: 'Product freezed successfully' });
  }

  @Auth(ProductEndpoint.create)
  @Patch(':productId/restore')
  async restore(
    @Param() { productId }: UpdateProductParamsDto,
    @User() user: HUserDocument,
  ): Promise<IResponse<Product>> {
    const Product = await this.productService.restore(productId, user);

    return successResponse<Product>({
      message: 'Product restored successfully',
      data: { Product },
    });
  }

  @Auth(ProductEndpoint.create)
  @Delete(':productId/delete')
  async remove(
    @Param() { productId }: UpdateProductParamsDto,
  ): Promise<IResponse> {
    await this.productService.delete(productId);
    return successResponse({ message: 'Product deleted successfully' });
  }

  @Ttl(40)
  @UseInterceptors(RedisCacheInterceptor)
  @Get('/')
  async findAll(
    @Query() query: GetAllDto,
  ): Promise<IResponse<GetAllResponse<IProduct>>> {
    const allProducts = await this.productService.findAll(query);

    return successResponse<GetAllResponse<IProduct>>({ data: allProducts });
  }

  @Get('/archive')
  async findAllArchive(
    @Query() query: GetAllDto,
  ): Promise<IResponse<GetAllResponse<IProduct>>> {
    const allProducts = await this.productService.findAll(query, true);

    return successResponse<GetAllResponse<IProduct>>({ data: allProducts });
  }

  @Get('/:productId')
  async findOne(
    @Param() { productId }: UpdateProductParamsDto,
  ): Promise<IResponse<Product>> {
    const Product = await this.productService.findOne(productId);

    return successResponse<Product>({ data: Product });
  }
  @Auth(ProductEndpoint.create)
  @Get('/:productId/archive')
  async findOneArchive(
    @Param() { productId }: UpdateProductParamsDto,
  ): Promise<IResponse<Product>> {
    const Product = await this.productService.findOne(productId, true);

    return successResponse<Product>({ data: Product });
  }

  @Auth(ProductEndpoint.wishlist)
  @Post('/:productId/add-to-wishlist')
  async addToWishlist(
    @Param() { productId }: UpdateProductParamsDto,
    @User() user: HUserDocument,
  ): Promise<IResponse<Product>> {
    const Product = await this.productService.addToWishlist(productId, user);

    return successResponse<Product>({
      message: 'product added to wishlist successfully',
      data: { Product },
    });
  }

  @Auth(ProductEndpoint.wishlist)
  @Post('/:productId/remove-from-wishlist')
  async removeFromWishlist(
    @Param() { productId }: UpdateProductParamsDto,
    @User() user: HUserDocument,
  ): Promise<IResponse> {
    const Product = await this.productService.removeFromWishlist(
      productId,
      user,
    );

    return successResponse<Product>({
      message: 'product removed from wishlist successfully',
    });
  }
}
