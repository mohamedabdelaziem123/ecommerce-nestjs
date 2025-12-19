import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';

export const User = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    let user: any;

    switch (ctx.getType<string>()) {
      case 'http':
        user = ctx.switchToHttp().getRequest().credentials.user;
        break;

      case 'ws':
        user = ctx.switchToWs().getClient().credentials.user;
        break;

      case 'graphql':
        user =
          GqlExecutionContext.create(ctx).getContext().req.credentials.user;
        break;

      default:
        break;
    }

    return user;
  },
);
