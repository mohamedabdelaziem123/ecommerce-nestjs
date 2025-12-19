import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseInterceptors,
  MaxFileSizeValidator,
  ParseFilePipe,
  UploadedFile,
  ValidationPipe,
  UsePipes,
  Query,
} from '@nestjs/common';
import { BrandService } from './brand.service';
import { CreateBrandDto } from './dto/create-brand.dto';
import {
  Auth,
  cloudUpload,
  GetAllResponse,
  IBrand,
  IResponse,
  successResponse,
  User,
  validFilesFormat,
} from 'src/common';
import { BrandEndpoint } from './brand.authorization';
import { FileInterceptor } from '@nestjs/platform-express';
import type { HUserDocument } from 'src/DB';
import { Brand } from './entities/brand.entity';
import { UpdateBrandDto, UpdateBrandParamsDto } from './dto/update-brand.dto';
import { GetAllDto } from 'src/common';

@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
  }),
)
@Controller('brand')
export class BrandController {
  constructor(private readonly brandService: BrandService) {}

  @UseInterceptors(
    FileInterceptor(
      'brand-image',
      cloudUpload({ fileValidation: validFilesFormat.image, sizeMB: 10 }),
    ),
  )
  @Auth(BrandEndpoint.create)
  @Post('/')
  async create(
    @Body() createBrandDto: CreateBrandDto,
    @UploadedFile(
      new ParseFilePipe({
        fileIsRequired: true,
        validators: [new MaxFileSizeValidator({ maxSize: 2 * 1024 * 1024 })],
      }),
    )
    file: Express.Multer.File,
    @User() user: HUserDocument,
  ): Promise<IResponse<Brand>> {
    const brand = await this.brandService.create(createBrandDto, file, user);

    return successResponse<Brand>({ status: 201, data: { brand } });
  }

  @Get('/')
  async findAll(@Query() query: GetAllDto): Promise<IResponse<GetAllResponse<IBrand>>> {
    const allBrands = await this.brandService.findAll(query);

    return successResponse<GetAllResponse<IBrand>>({ data: allBrands });
  }

  @Get('/archive')
  async findAllArchive(
    @Query() query: GetAllDto,
  ): Promise<IResponse<GetAllResponse<IBrand>>> {
    const allBrands = await this.brandService.findAll(query, true);

    return successResponse<GetAllResponse<IBrand>>({ data: allBrands });
  }

  @Get('/:brandId')
  async findOne(
    @Param() { brandId }: UpdateBrandParamsDto,
  ): Promise<IResponse<Brand>> {
    const brand = await this.brandService.findOne(brandId);

    return successResponse<Brand>({ data: brand });
  }

  @Auth(BrandEndpoint.create)
  @Get('/:brandId/archive')
  async findOneArchive(
    @Param() { brandId }: UpdateBrandParamsDto,
  ): Promise<IResponse<Brand>> {
    const brand = await this.brandService.findOne(brandId, true);

    return successResponse<Brand>({ data: brand });
  }
  @Auth(BrandEndpoint.create)
  @Patch(':brandId/update')
  async update(
    @Param() { brandId }: UpdateBrandParamsDto,
    @Body() updateBrand: UpdateBrandDto,
    @User() user: HUserDocument,
  ): Promise<IResponse<Brand>> {
    const brand = await this.brandService.update(brandId, updateBrand, user);

    return successResponse<Brand>({ data: { brand } });
  }

  @Auth(BrandEndpoint.create)
  @UseInterceptors(
    FileInterceptor(
      'brand-image',
      cloudUpload({ fileValidation: validFilesFormat.image }),
    ),
  )
  @Patch(':brandId/attachment')
  async updateAttachment(
    @Param() { brandId }: UpdateBrandParamsDto,
    @UploadedFile(ParseFilePipe)
    file: Express.Multer.File,
    @User() user: HUserDocument,
  ): Promise<IResponse<Brand>> {
    const brand = await this.brandService.updateAttachment(brandId, file, user);

    return successResponse<Brand>({ data: { brand } });
  }

  @Auth(BrandEndpoint.create)
  @Delete(':brandId/freeze')
  async freeze(
    @Param() { brandId }: UpdateBrandParamsDto,
    @User() user: HUserDocument,
  ): Promise<IResponse> {
    await this.brandService.freeze(brandId, user);

    return successResponse({ message: 'brand freezed successfully' });
  }

  @Auth(BrandEndpoint.create)
  @Patch(':brandId/restore')
  async restore(
    @Param() { brandId }: UpdateBrandParamsDto,
    @User() user: HUserDocument,
  ): Promise<IResponse<Brand>> {
    const brand = await this.brandService.restore(brandId, user);

    return successResponse<Brand>({
      message: 'brand restored successfully',
      data: { brand },
    });
  }

  @Auth(BrandEndpoint.create)
  @Delete(':brandId/delete')
  async remove(@Param() { brandId }: UpdateBrandParamsDto): Promise<IResponse> {
    await this.brandService.delete(brandId);
    return successResponse({ message: 'brand deleted successfully' });
  }
}
