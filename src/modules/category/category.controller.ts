import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseInterceptors,
  UploadedFile,
  ParseFilePipe,
  MaxFileSizeValidator,
  Query,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { CategoryService } from './category.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import {
  UpdateCategoryDto,
  UpdateCategoryParamsDto,
} from './dto/update-category.dto';
import type { HUserDocument } from 'src/DB';
import {
  Auth,
  cloudUpload,
  GetAllDto,
  GetAllResponse,
  ICategory,
  IResponse,
  successResponse,
  User,
  validFilesFormat,
} from 'src/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CategoryEndpoint } from '../category/category.authorization';
import {
  Category,
} from './entities/category.entity';

@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
  }),
)
@Controller('category')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @UseInterceptors(
    FileInterceptor(
      'category-image',
      cloudUpload({ fileValidation: validFilesFormat.image, sizeMB: 10 }),
    ),
  )
  @Auth(CategoryEndpoint.create)
  @Post('/')
  async create(
    @Body() createcategoryDto: CreateCategoryDto,
    @UploadedFile(ParseFilePipe)
    file: Express.Multer.File,
    @User() user: HUserDocument,
  ): Promise<IResponse<Category>> {
    const Category = await this.categoryService.create(
      createcategoryDto,
      file,
      user,
    );

    return successResponse<Category>({ status: 201, data: { Category } });
  }

  @Get('/')
  async findAll(@Query() query: GetAllDto): Promise<IResponse<GetAllResponse<ICategory>>> {
    const allcategorys = await this.categoryService.findAll(query);

    return successResponse<GetAllResponse<ICategory>>({ data: allcategorys });
  }

  @Get('/archive')
  async findAllArchive(
    @Query() query: GetAllDto,
  ): Promise<IResponse<GetAllResponse<ICategory>>> {
    const allcategorys = await this.categoryService.findAll(query, true);

    return successResponse<GetAllResponse<ICategory>>({ data: allcategorys });
  }

  @Get('/:categoryId')
  async findOne(
    @Param() { categoryId }: UpdateCategoryParamsDto,
  ): Promise<IResponse<Category>> {
    const category = await this.categoryService.findOne(categoryId);

    return successResponse<Category>({ data: category });
  }

  @Auth(CategoryEndpoint.create)
  @Get('/:categoryId/archive')
  async findOneArchive(
    @Param() { categoryId }: UpdateCategoryParamsDto,
  ): Promise<IResponse<Category>> {
    const category = await this.categoryService.findOne(categoryId, true);

    return successResponse<Category>({ data: category });
  }
  @Auth(CategoryEndpoint.create)
  @Patch(':categoryId/update')
  async update(
    @Param() { categoryId }: UpdateCategoryParamsDto,
    @Body() updatecategory: UpdateCategoryDto,
    @User() user: HUserDocument,
  ): Promise<IResponse<Category>> {
    const Category = await this.categoryService.update(
      categoryId,
      updatecategory,
      user,
    );

    return successResponse<Category>({ data: { Category } });
  }

  @Auth(CategoryEndpoint.create)
  @UseInterceptors(
    FileInterceptor(
      'category-image',
      cloudUpload({ fileValidation: validFilesFormat.image }),
    ),
  )
  @Patch(':categoryId/attachment')
  async updateAttachment(
    @Param() { categoryId }: UpdateCategoryParamsDto,
    @UploadedFile(ParseFilePipe)
    file: Express.Multer.File,
    @User() user: HUserDocument,
  ): Promise<IResponse<Category>> {
    const Category = await this.categoryService.updateAttachment(
      categoryId,
      file,
      user,
    );

    return successResponse<Category>({ data: { Category } });
  }

  @Auth(CategoryEndpoint.create)
  @Delete(':categoryId/freeze')
  async freeze(
    @Param() { categoryId }: UpdateCategoryParamsDto,
    @User() user: HUserDocument,
  ): Promise<IResponse> {
    await this.categoryService.freeze(categoryId, user);

    return successResponse({ message: 'category freezed successfully' });
  }

  @Auth(CategoryEndpoint.create)
  @Patch(':categoryId/restore')
  async restore(
    @Param() { categoryId }: UpdateCategoryParamsDto,
    @User() user: HUserDocument,
  ): Promise<IResponse<Category>> {
    const Category = await this.categoryService.restore(categoryId, user);

    return successResponse<Category>({
      message: 'category restored successfully',
      data: { Category },
    });
  }

  @Auth(CategoryEndpoint.create)
  @Delete(':categoryId/delete')
  async remove(
    @Param() { categoryId }: UpdateCategoryParamsDto,
  ): Promise<IResponse> {
    await this.categoryService.delete(categoryId);
    return successResponse({ message: 'category deleted successfully' });
  }
}
