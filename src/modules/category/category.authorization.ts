import { RoleEnum } from 'src/common';

export const CategoryEndpoint = {
  create: [RoleEnum.admin, RoleEnum.superAdmin],
};
