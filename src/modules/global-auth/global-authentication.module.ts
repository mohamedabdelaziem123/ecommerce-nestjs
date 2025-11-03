import { Global, Module } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { tokenService } from 'src/common';
import { OtpRepository, userModel, UserRepository } from 'src/DB';
import { otpModel } from 'src/DB/model/otp.model';
import { tokenModel } from 'src/DB/model/token.model';
import { TokenRepository } from 'src/DB/repository/token.repository';

@Global()
@Module({
  imports: [userModel, tokenModel],
  providers: [UserRepository, tokenService, TokenRepository, JwtService],
  exports:[UserRepository, tokenService, TokenRepository, JwtService , userModel , tokenModel]
})
export class GlobalAuthenticationModule {}
