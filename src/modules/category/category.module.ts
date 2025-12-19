import { Module } from '@nestjs/common';
import { CategoryService } from './category.service';
import { CategoryController } from './category.controller';
import {
  brandModel,
  BrandRepository,
  categoryModel,
  CategoryRepository,
} from 'src/DB';
import { BrandService } from '../brand/brand.service';
import { S3Service } from 'src/common';

@Module({
  imports: [categoryModel, brandModel],
  controllers: [CategoryController],
  providers: [
    CategoryService,
    BrandService,
    S3Service,
    CategoryRepository,
    BrandRepository,
  ],
})
export class CategoryModule {}
