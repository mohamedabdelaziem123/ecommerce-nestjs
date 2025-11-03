import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { userModel } from 'src/DB/model';
import { OtpRepository, UserRepository } from 'src/DB';
import { JwtModule } from '@nestjs/jwt';
import { EmailModule } from '../email/email.module';
import { otpModel } from 'src/DB/model/otp.model';
import { tokenService } from 'src/common';
import { TokenRepository } from 'src/DB/repository/token.repository';
import { tokenModel } from 'src/DB/model/token.model';
import { GlobalAuthenticationModule } from '../global-auth/global-authentication.module';

@Module({
  imports: [otpModel, GlobalAuthenticationModule, EmailModule],
  controllers: [AuthController],
  providers: [AuthService, OtpRepository],
})
export class AuthModule {}
