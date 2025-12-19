import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UsePipes,
  ValidationPipe,
  ParseFilePipe,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { CouponService } from './coupon.service';
import { CreateCouponDto } from './dto/create-coupon.dto';
import { UpdateCouponDto } from './dto/update-coupon.dto';
import {
  Auth,
  cloudUpload,
  RoleEnum,
  successResponse,
  User,
  validFilesFormat,
} from 'src/common';
import { type HUserDocument } from 'src/DB';
import { FileInterceptor } from '@nestjs/platform-express';

@Auth([RoleEnum.admin, RoleEnum.superAdmin , RoleEnum.user])
@UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
@Controller('coupon')
export class CouponController {
  constructor(private readonly couponService: CouponService) {}

  @UseInterceptors(
    FileInterceptor(
      'coupon-image',
      cloudUpload({ fileValidation: validFilesFormat.image }),
    ),
  )
  @Post('/')
  async create(
    @Body() createCouponDto: CreateCouponDto,
    @UploadedFile(ParseFilePipe) file: Express.Multer.File,
    @User() user: HUserDocument,
  ) {
    const Coupon = await this.couponService.create(createCouponDto, file, user);

    return successResponse({ status: 201, data: { Coupon } });
  }

  @Get()
  findAll() {
    return this.couponService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.couponService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateCouponDto: UpdateCouponDto) {
    return this.couponService.update(+id, updateCouponDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.couponService.remove(+id);
  }
}
