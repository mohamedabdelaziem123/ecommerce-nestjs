import { Module } from '@nestjs/common';
import { BrandService } from './brand.service';
import { BrandController } from './brand.controller';
import { brandModel, BrandRepository } from 'src/DB';
import { S3Service } from 'src/common';

@Module({
  imports:[brandModel],
  controllers: [BrandController],
  providers: [BrandService,BrandRepository , S3Service],
})
export class BrandModule {}
