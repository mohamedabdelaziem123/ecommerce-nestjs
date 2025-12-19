import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { folderEnum, GetAllDto, GetAllResponse, ICategory, S3Service } from 'src/common';
import { Types } from 'mongoose';
import { BrandRepository, CategoryRepository, HUserDocument } from 'src/DB';
import { randomUUID } from 'node:crypto';
import { Category } from './entities/category.entity';

@Injectable()
export class CategoryService {
  constructor(
    private readonly CategoryRepository: CategoryRepository,
    private readonly s3Service: S3Service,
    private readonly brandRepository: BrandRepository,
  ) {}
  async create(
    createCategory: CreateCategoryDto,
    file: Express.Multer.File,
    user: HUserDocument,
  ): Promise<ICategory> {
    const { name } = createCategory;

    const CategoryExists = await this.CategoryRepository.findOne({
      filter: { name },
    });

    if (CategoryExists) {
      throw new ConflictException(
        CategoryExists.freezedAt
          ? 'duplicated with archived Categorys'
          : 'Category already exists',
      );
    }

    const brands = [...(new Set(createCategory.brands) || {})];

    const DBbrands = await this.brandRepository.find({
      filter: { _id: { $in: brands } },
    });

    if (brands.length !== DBbrands.length) {
      throw new BadRequestException('some or all of the brands does not exist');
    }

    let assetFolderId: string = randomUUID();

    const image = await this.s3Service.uploadFile({
      file,
      path: `${folderEnum.Category}/${assetFolderId}`,
    });

    const [Category] = await this.CategoryRepository.create({
      data: [
        {
          ...createCategory,
          brands: brands.map((brand) =>
            Types.ObjectId.createFromHexString(brand as unknown as string),
          ),
          image,
          assetFolderId,
          createdBy: user._id,
        },
      ],
    });

    if (!Category) {
      await this.s3Service.deleteFile({ Key: image });
      throw new BadRequestException('fail to create the Category');
    }

    return Category;
  }

  async findAll(
    { page, size, search }: GetAllDto,
    archive?: boolean,
  ): Promise<GetAllResponse<ICategory>> {
    const allCategorys = await this.CategoryRepository.paginate({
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

    return allCategorys;
  }

  async findOne(
    categoryId: Types.ObjectId,
    archive?: boolean,
  ): Promise<Category> {
    const Category = await this.CategoryRepository.findOne({
      filter: {
        _id: categoryId,
        ...(archive
          ? { paranoid: false, freezedAt: { $exists: true } }
          : { freezedAt: { $exists: false } }),
      },
    });

    if (!Category) {
      throw new NotFoundException('fail to find a match');
    }

    return { Category };
  }

  async update(
    categoryId: Types.ObjectId,
    updateCategory: UpdateCategoryDto,
    user: HUserDocument,
  ): Promise<ICategory> {
    if (
      updateCategory.name &&
      (await this.CategoryRepository.findOne({
        filter: { name: updateCategory.name },
      }))
    ) {
      throw new ConflictException('Category name already exist');
    }

    const brands = [...(new Set(updateCategory.brands) || {})];

    const DBbrands = await this.brandRepository.find({
      filter: { _id: { $in: brands } },
    });

    if (brands.length !== DBbrands.length) {
      throw new BadRequestException('some or all of the brands does not exist');
    }

    const removedBrands = updateCategory.removedBrands ?? [];

    delete updateCategory.removedBrands;

    const Category = await this.CategoryRepository.findOneAndUpdate({
      filter: { _id: categoryId, paranoid: true },
      update: {
        ...updateCategory,
        updatedBy: user._id,
        $set: {
          brands: {
            $setUnion: [
              {
                $setDifference: [
                  '$brands',
                  removedBrands.map(
                    (brand) => new Types.ObjectId(brand.toString()),
                  ),
                ],
              },

              brands.map((brand) => new Types.ObjectId(brand.toString())),
            ],
          },
        },
      },
    });

    if (!Category) {
      throw new BadRequestException('error updating the Category');
    }

    return Category;
  }

  async updateAttachment(
    categoryId: Types.ObjectId,
    file: Express.Multer.File,
    user: HUserDocument,
  ): Promise<ICategory> {
    const Category = await this.CategoryRepository.findOne({
      filter: { _id: categoryId, paranoid: true },
    });
    if (!Category) {
      throw new BadRequestException('fail to find a Category instance');
    }
    const image = await this.s3Service.uploadFile({
      file,
      path: `${folderEnum.Category}/${Category.assetFolderId}`,
    });

    const updatedCategory = await this.CategoryRepository.findOneAndUpdate({
      filter: { _id: categoryId, paranoid: true },
      update: { image, updatedBy: user._id },
      options: { new: false },
    });

    if (!updatedCategory) {
      await this.s3Service.deleteFile({ Key: image });
      throw new BadRequestException('fail to update Category image');
    }
    await this.s3Service.deleteFile({ Key: Category.image });

    return Category;
  }

  async freeze(
    categoryId: Types.ObjectId,
    user: HUserDocument,
  ): Promise<string> {
    const freezedCategory = await this.CategoryRepository.findOneAndUpdate({
      filter: { _id: categoryId, paranoid: true },
      update: {
        freezedAt: new Date(),
        $unset: { restoredAt: true },
        updatedBy: user._id,
      },
    });

    if (!freezedCategory) {
      throw new BadRequestException('fail to freeze the Category');
    }

    return 'Done';
  }

  async restore(
    categoryId: Types.ObjectId,
    user: HUserDocument,
  ): Promise<ICategory> {
    const restoredCategory = await this.CategoryRepository.findOneAndUpdate({
      filter: {
        _id: categoryId,
        paranoid: false,
        freezedAt: { $exists: true },
      },
      update: {
        restoredAt: new Date(),
        $unset: { freezedAt: true },
        updatedBy: user._id,
      },
    });

    if (!restoredCategory) {
      throw new BadRequestException('fail to restore the Category');
    }

    return restoredCategory;
  }

  async delete(categoryId: Types.ObjectId): Promise<string> {
    const deletedCategory = await this.CategoryRepository.findOneAndDelete({
      filter: {
        _id: categoryId,
        paranoid: false,
        freezedAt: { $exists: true },
      },
    });

    if (!deletedCategory) {
      throw new BadRequestException(
        'fail to delete the Category or its not freezed',
      );
    }

    this.s3Service.deleteFile({ Key: deletedCategory.image });

    return 'Done';
  }
}
