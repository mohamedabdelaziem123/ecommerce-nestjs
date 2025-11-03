import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  SetMetadata,
} from '@nestjs/common';
import { UserService } from './user.service';

import {
  AuthenticationGuard,
  AuthorizationGuard,
  RoleEnum,
  Roles,
  tokenEnum,
  User,
} from 'src/common';
import { Token } from 'src/common';
import { Auth } from 'src/common';
import type { HUserDocument } from 'src/DB';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Auth()
  @Get('/profile')
  profile(@User() user:HUserDocument) {

    console.log(user);
    
    return this.userService.profile();
  }
}
