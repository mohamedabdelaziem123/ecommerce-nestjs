import { CustomDecorator, SetMetadata } from '@nestjs/common';
import { RoleEnum } from '../enums';

export const Roles = (
  accessRoles: RoleEnum[] = [RoleEnum.admin, RoleEnum.user],
):CustomDecorator<string> => {
  return SetMetadata('Roles', accessRoles);
};
