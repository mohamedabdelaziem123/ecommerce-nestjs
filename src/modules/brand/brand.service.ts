import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateBrandDto } from './dto/create-brand.dto';
import { BrandRepository, HUserDocument } from 'src/DB';
import { folderEnum, GetAllDto, GetAllResponse, IBrand, S3Service } from 'src/common';
import { Types } from 'mongoose';
import { UpdateBrandDto } from './dto/update-brand.dto';
import { Brand } from './entities/brand.entity';

@Injectable()
export class BrandService {
  constructor(
    private readonly brandRepository: BrandRepository,
    private readonly s3Service: S3Service,
  ) {}
  async create(
    createBrandDto: CreateBrandDto,
    file: Express.Multer.File,
    user: HUserDocument,
  ): Promise<IBrand> {
    const { name, slogan } = createBrandDto;

    const brandExists = await this.brandRepository.findOne({
      filter: { name },
    });

    if (brandExists) {
      throw new ConflictException(
        brandExists.freezedAt
          ? 'duplicated with archived brands'
          : 'brand already exists',
      );
    }

    const image = await this.s3Service.uploadFile({
      file,
      path: folderEnum.Brand,
    });

    const [Brand] = await this.brandRepository.create({
      data: [{ image, name, slogan, createdBy: user._id }],
    });

    if (!Brand) {
      await this.s3Service.deleteFile({ Key: image });
      throw new BadRequestException('fail to create the brand');
    }

    return Brand;
  }

  async findAll(
    { page, size, search }: GetAllDto,
    archive?: boolean,
  ): Promise<GetAllResponse<IBrand>> {
    const allBrands = await this.brandRepository.paginate({
      filter: {
        ...(search
          ? {
              $or: [
                { name: { $regex: search, $options: 'i' } },
                { slug: { $regex: search, $options: 'i' } },
                { slogan: { $regex: search, $options: 'i' } },
              ],
            }
          : {}),
        ...(archive ? { paranoid: false, freezedAt: { $exists: true } } : {}),
      },
      size,
      page,
    });

    return allBrands;
  }

  async findOne(
    brandId: Types.ObjectId,
    archive?: boolean,
  ): Promise<Brand> {
    const brand = await this.brandRepository.findOne({
      filter: {
        _id: brandId,
        ...(archive
          ? { paranoid: false, freezedAt: { $exists: true } }
          : { freezedAt: { $exists: false } }),
      },
    });

    if (!brand) {
      throw new NotFoundException('fail to find a match');
    }

    return { brand };
  }

  async update(
    brandId: Types.ObjectId,
    updateBrand: UpdateBrandDto,
    user: HUserDocument,
  ): Promise<IBrand> {
    if (
      updateBrand.name &&
      (await this.brandRepository.findOne({
        filter: { name: updateBrand.name },
      }))
    ) {
      throw new ConflictException('brand name already exist');
    }

    const brand = await this.brandRepository.findOneAndUpdate({
      filter: { _id: brandId, paranoid: true },
      update: { ...updateBrand, updatedBy: user._id },
    });

    console.log(brand);

    if (!brand) {
      throw new BadRequestException('error updating the brand');
    }

    return brand;
  }

  async updateAttachment(
    brandId: Types.ObjectId,
    file: Express.Multer.File,
    user: HUserDocument,
  ): Promise<IBrand> {
    const image = await this.s3Service.uploadFile({
      file,
      path: folderEnum.Brand,
    });
    const brand = await this.brandRepository.findOneAndUpdate({
      filter: { _id: brandId, paranoid: true },
      update: { image, updatedBy: user._id },
      options: { new: false },
    });
    if (!brand) {
      await this.s3Service.deleteFile({ Key: image });
      throw new BadRequestException('fail to update brand image');
    }

    await this.s3Service.deleteFile({ Key: brand.image });

    brand.image = image;

    return brand;
  }

  async freeze(brandId: Types.ObjectId, user: HUserDocument): Promise<string> {
    const freezedBrand = await this.brandRepository.findOneAndUpdate({
      filter: { _id: brandId, paranoid: true },
      update: {
        freezedAt: new Date(),
        $unset: { restoredAt: true },
        updatedBy: user._id,
      },
    });

    if (!freezedBrand) {
      throw new BadRequestException('fail to freeze the brand');
    }

    return 'Done';
  }

  async restore(brandId: Types.ObjectId, user: HUserDocument): Promise<IBrand> {
    const restoredBrand = await this.brandRepository.findOneAndUpdate({
      filter: { _id: brandId, paranoid: false, freezedAt: { $exists: true } },
      update: {
        restoredAt: new Date(),
        $unset: { freezedAt: true },
        updatedBy: user._id,
      },
    });

    if (!restoredBrand) {
      throw new BadRequestException('fail to restore the brand');
    }

    return restoredBrand;
  }

  async delete(brandId: Types.ObjectId): Promise<string> {
    const deletedBrand = await this.brandRepository.findOneAndDelete({
      filter: { _id: brandId, paranoid: false, freezedAt: { $exists: true } },
    });

    if (!deletedBrand) {
      throw new BadRequestException(
        'fail to delete the brand or its not freezed',
      );
    }

    this.s3Service.deleteFile({ Key: deletedBrand.image });

    return 'Done';
  }
}
