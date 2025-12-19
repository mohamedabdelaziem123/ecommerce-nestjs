import { RoleEnum } from 'src/common';

export const ProductEndpoint = {
  create: [RoleEnum.admin, RoleEnum.superAdmin ],
  wishlist: [RoleEnum.admin, RoleEnum.user ]
};