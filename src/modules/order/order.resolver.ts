import { Auth, GetAllGqlDto, RoleEnum, User } from 'src/common';
import { allOrdersResponse } from './entities/order.entity';
import { OrderService } from './order.service';
import { Resolver, Query, Args } from '@nestjs/graphql';
import { type HUserDocument } from 'src/DB';

@Resolver()
export class orderResolver {
  constructor(private orderService: OrderService) {}

  @Query(() => allOrdersResponse, {
    name: 'orders',
    description: 'all orders using gql',
  })
  @Auth([RoleEnum.user])
  async allOrders(
    @Args('data', { nullable: true }) getAllGqlDto: GetAllGqlDto,
    @User() user: HUserDocument,
  ) {
    console.log({ GqlUser: user });

    return this.orderService.findAll(getAllGqlDto, false);
  }
}
