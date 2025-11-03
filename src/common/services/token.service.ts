import {
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService, JwtSignOptions, JwtVerifyOptions } from '@nestjs/jwt';
import { HUserDocument, User, UserRepository } from 'src/DB';
import { TokenRepository } from 'src/DB/repository/token.repository';
import { randomUUID } from 'crypto';
import { RoleEnum, tokenEnum } from '../enums';
import { JwtPayload } from 'jsonwebtoken';
import { HTokenDocument } from 'src/DB/model/token.model';
import { Logincredentials } from '../entities/token.entity';
import { Types } from 'mongoose';

@Injectable()
export class tokenService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly userRepository: UserRepository,
    private readonly tokenRepository: TokenRepository,
  ) {}

  signToken = ({
    payload,

    options = {
      expiresIn: Number(process.env.ACCESS_EXPIRES_IN),
      secret: process.env.ACCESS_USER_SIGNATURE as string,
    },
  }: {
    payload: JwtPayload;
    options?: JwtSignOptions;
  }): Promise<string> => {
    return this.jwtService.signAsync(payload, options);
  };

  verifyToken = ({
    token,

    options = { secret: process.env.ACCESS_USER_SIGNATURE as string },
  }: {
    token: string;

    options?: JwtVerifyOptions;
  }): Promise<any> => {
    return this.jwtService.verifyAsync(token, options);
  };

  getSignatures = (
    role: RoleEnum,
  ): { access_signature: string; refresh_signature: string } => {
    let signatureLevel: { access_signature: string; refresh_signature: string };

    switch (role) {
      case RoleEnum.admin:
        signatureLevel = {
          access_signature: process.env.ACCESS_ADMIN_SIGNATURE as string,
          refresh_signature: process.env.REFRESH_ADMIN_SIGNATURE as string,
        };

        break;

      default:
        signatureLevel = {
          access_signature: process.env.ACCESS_USER_SIGNATURE as string,
          refresh_signature: process.env.REFRESH_USER_SIGNATURE as string,
        };
        break;
    }

    return signatureLevel;
  };

  getdecodeSecret = (tokenType: tokenEnum, Bearer: RoleEnum): string => {
    let decodeSecret = this.getSignatures(
      Bearer == RoleEnum.admin ? RoleEnum.admin : RoleEnum.user,
    );

    return tokenType == tokenEnum.access
      ? decodeSecret.access_signature
      : decodeSecret.refresh_signature;
  };

  decodeToken = async ({
    tokenType = tokenEnum.access,
    authorization,
  }: {
    authorization: string;
    tokenType: tokenEnum;
  }): Promise<{
    user?: HUserDocument;
    decoded?: JwtPayload;
  }> => {
    try {
      const [Bearer, token] = authorization?.split(' ') || [];

      if (!Bearer || !token) {
        throw new UnauthorizedException('unauthorized access');
      }

      let decoded: JwtPayload;
      let secret = this.getdecodeSecret(tokenType, Bearer as RoleEnum);
      try {
        decoded = await this.verifyToken({
          token,

          options: {
            secret,
          },
        });
      } catch (error) {
        throw new UnauthorizedException('unauthorized access');
      }

      const user = await this.userRepository.findOne({
        filter: { _id: decoded.sub as string },
      });

      if (!user) {
        throw new ForbiddenException('access forbidden non existing user');
      }

      if (
        await this.tokenRepository.findOne({
          filter: { jwtId: decoded.jti, createdBy: user?._id },
        })
      ) {
        throw new ForbiddenException('access forbidden ');
      }

      if (
        Number(user?.changeCredientialTime?.getTime()) >
        Number(decoded?.iat) * 1000
      ) {
        throw new ForbiddenException('access forbidden try logging in again');
      }

      return { user, decoded };
    } catch (error) {
      throw new InternalServerErrorException(error.message || 'server error');
    }
  };

  async generateLoginCredentials(
    user: User & { _id: string },
  ): Promise<Logincredentials> {
    const { access_signature, refresh_signature } = this.getSignatures(
      user.role,
    );

    const jti = randomUUID();

    const refresh_token = await this.signToken({
      payload: { sub: user._id, jti },
      options: {
        expiresIn: Number(process.env.REFRESH_EXPIRES_IN),
        secret: refresh_signature,
      },
    });

    const access_token = await this.signToken({
      payload: { sub: user._id, jti },
      options: {
        expiresIn: Number(process.env.ACCESS_EXPIRES_IN),
        secret: access_signature,
      },
    });

    return { access_token, refresh_token };
  }
  revokeToken = async (decoded: JwtPayload): Promise<HTokenDocument> => {
    return await this.tokenRepository.createToken({
      data: [
        {
          createdBy: Types.ObjectId.createFromHexString(decoded?.sub as string),
          jwtId: decoded?.jti,
          expiresAt:
            new Date().getSeconds() + Number(process.env.REFRESH_EXPIRES_IN),
        },
      ],
    });
  };
}
