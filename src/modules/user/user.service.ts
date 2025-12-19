import { BadRequestException, Injectable } from '@nestjs/common';
import { HUserDocument, UserRepository } from 'src/DB';
import { S3Service, storageEnum } from 'src/common';

@Injectable()
export class UserService {
  constructor(
    private UserRepository: UserRepository,
    private readonly s3Service: S3Service,
  ) {}

  async profile(user: HUserDocument): Promise<HUserDocument> {
    const profile = await this.UserRepository.findOne({
      filter: { _id: user?._id },
      options: { populate: [{ path: 'wishlist' }] },
    });

    if (!profile) {
      throw new BadRequestException('fail to update the image ');
    }
    return profile;
  }

  async profileImage(
    user: HUserDocument,
    file: Express.Multer.File,
  ): Promise<HUserDocument> {
    const profileImage = await this.s3Service.uploadFile({
      Bucket: process.env.AWS_BUCKET as string,
      file: file as Express.Multer.File,
      storage: storageEnum.memory,
      path: `${user?._id}/profile-image`,
    });

    const data = await this.UserRepository.findOneAndUpdate({
      filter: { _id: user?._id },
      update: { profileImage },
    });

    if (!data) {
      throw new BadRequestException('fail to update the image ');
    }
    return data;
  }
}
