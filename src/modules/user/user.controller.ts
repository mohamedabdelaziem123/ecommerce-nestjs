import {
  Controller,
  Get,
  Post,
  UseInterceptors,
  UploadedFile,
  ParseFilePipe,
  MaxFileSizeValidator,
} from '@nestjs/common';
import { UserService } from './user.service';
import { IResponse, IUser, RoleEnum, successResponse, User } from 'src/common';
import { Auth } from 'src/common';
import type { HUserDocument } from 'src/DB';
import { FileInterceptor } from '@nestjs/platform-express';
import { validFilesFormat } from 'src/common';
import { cloudUpload } from 'src/common';
import { Profile } from './entities/user.entity';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Auth([RoleEnum.user])
  @Get('/profile')
  async profile(@User() user: HUserDocument): Promise<IResponse<Profile>> {
    const Profile: IUser = await this.userService.profile(user);

    return successResponse({ data: { Profile } });
  }

  @UseInterceptors(
    FileInterceptor(
      'image',
      cloudUpload({ fileValidation: validFilesFormat.image }),
    ),
  )
  @Auth([RoleEnum.user])
  @Post('/profile-image')
  async profileImage(
    @User() user: HUserDocument,
    @UploadedFile(
      new ParseFilePipe({
        fileIsRequired: true,
        validators: [new MaxFileSizeValidator({ maxSize: 2 * 1024 * 1024 })],
      }),
    )
    file: Express.Multer.File,
  ): Promise<IResponse<Profile>> {
    const Profile: IUser = await this.userService.profileImage(user, file);

    return successResponse<Profile>({
      data: { Profile },
    });
  }
}
