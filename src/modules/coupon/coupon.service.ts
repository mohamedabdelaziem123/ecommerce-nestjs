import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { CreateCouponDto } from './dto/create-coupon.dto';
import { UpdateCouponDto } from './dto/update-coupon.dto';
import { type HUserDocument } from 'src/DB';
import { CouponRepository } from 'src/DB/repository/coupon.repository';
import { folderEnum, ICoupon, IResponse, S3Service } from 'src/common';
import { Coupon } from './entities/coupon.entity';

@Injectable()
export class CouponService {
  constructor(
    private readonly couponRepository: CouponRepository,
    private readonly s3Service: S3Service,
  ) {}
  async create(
    createCouponDto: CreateCouponDto,
    file: Express.Multer.File,
    user: HUserDocument,
  ): Promise<ICoupon> {
    const { name } = createCouponDto;

    const couponExists = await this.couponRepository.findOne({
      filter: { name },
    });

    if (couponExists) {
      throw new ConflictException('this coupon name already exists');
    }

    const image = await this.s3Service.uploadFile({
      file,
      path: folderEnum.coupon,
    });

    const [Coupon] = await this.couponRepository.create({
      data: [{ ...createCouponDto, image, createdBy: user._id }],
    });

    if (!Coupon) {
      await this.s3Service.deleteFile({ Key: image });
      throw new BadRequestException('fail to create the coupon');
    }

    return Coupon;
  }

  findAll() {
    return `This action returns all coupon`;
  }

  findOne(id: number) {
    return `This action returns a #${id} coupon`;
  }

  update(id: number, updateCouponDto: UpdateCouponDto) {
    return `This action updates a #${id} coupon`;
  }

  remove(id: number) {
    return `This action removes a #${id} coupon`;
  }
}
