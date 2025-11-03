import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { tokenEnum } from 'src/common/enums';
import { tokenService } from 'src/common/services';

@Injectable()
export class AuthenticationGuard implements CanActivate {
  constructor(
    private readonly TokenService: tokenService,
    private readonly reflector: Reflector,
  ) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    let req: any;
    let authorization: string;

    let tokenType: tokenEnum = this.reflector.getAllAndOverride<tokenEnum>(
      'tokenType',
      [ context.getHandler(),context.getClass()],
    ) ?? tokenEnum.access;

    switch (context.getType()) {
      case 'http':
        req = context.switchToHttp().getRequest();
        authorization = req.headers.authorization;

        const { user, decoded } = await this.TokenService.decodeToken({
          tokenType,
          authorization,
        });
       
        req.credentials= { user, decoded }
        break;

      default:
        break;
    }

      

    return true;
  }
}
