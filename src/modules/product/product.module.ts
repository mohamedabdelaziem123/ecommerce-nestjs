import { Module } from '@nestjs/common';
import { ProductService } from './product.service';
import { ProductController } from './product.controller';
import {
  brandModel,
  BrandRepository,
  categoryModel,
  CategoryRepository,
  productModel,
  ProductRepository,
  UserRepository,
} from 'src/DB';
import { S3Service } from 'src/common';

@Module({
  imports: [categoryModel, brandModel, productModel],
  controllers: [ProductController],
  providers: [
    ProductService,
    S3Service,
    ProductRepository,
    CategoryRepository,
    BrandRepository,
    UserRepository
  ],
})
export class ProductModule {}
