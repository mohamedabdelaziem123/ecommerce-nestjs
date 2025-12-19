import { type MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { preAuthentication, S3Service, tokenService } from 'src/common';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { OtpRepository, userModel, UserRepository } from 'src/DB';
import { TokenRepository } from 'src/DB/repository/token.repository';
import { otpModel } from 'src/DB/model/otp.model';
import { tokenModel } from 'src/DB/model/token.model';
import { GlobalAuthenticationModule } from '../global-auth/global-authentication.module';
import { S3Client } from '@aws-sdk/client-s3';


@Module({
  imports: [GlobalAuthenticationModule],
  controllers: [UserController],
  providers: [UserService,S3Service],
})
export class UserModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(preAuthentication).forRoutes(UserController);
  }
}
