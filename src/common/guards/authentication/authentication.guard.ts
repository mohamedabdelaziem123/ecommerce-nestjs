import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { WsException } from '@nestjs/websockets';
import { tokenEnum } from 'src/common/enums';
import { tokenService } from 'src/common/services';
import { getAuthSocket } from 'src/common/utils';
import { GqlExecutionContext } from '@nestjs/graphql';

@Injectable()
export class AuthenticationGuard implements CanActivate {
  constructor(
    private readonly TokenService: tokenService,
    private readonly reflector: Reflector,
  ) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    let req: any;
    let authorization: string | undefined;

    let tokenType: tokenEnum =
      this.reflector.getAllAndOverride<tokenEnum>('tokenType', [
        context.getHandler(),
        context.getClass(),
      ]) ?? tokenEnum.access;

    switch (context.getType<string>()) {
      case 'http':
        req = context.switchToHttp().getRequest();
        authorization = req.headers.authorization;

        //console.log(authorization);
        break;

      case 'ws':
        req = context.switchToWs().getClient();
        authorization = getAuthSocket(req);

       // console.log(authorization);

        break;
      case 'graphql':
        req = GqlExecutionContext.create(context).getContext().req;
        authorization = req.headers.authorization;

       // console.log(authorization);

        break;

      default:
        break;
    }

    if (!authorization) {
      return false;
    }
    const { user, decoded } = await this.TokenService.decodeToken({
      tokenType: tokenEnum.access,
      authorization: authorization,
    });

    req.credentials = { user, decoded };

    return true;
  }
}
