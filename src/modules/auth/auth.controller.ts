import {
  Controller,
  Post,
  Body,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import {
  ConfirmEmailOtpBodyDto,
  resetforgotpasswordDto,
  sendConfirmEmailOtpBodyDto,
  SendforgotpasswordDto,
  SignupBodyDto,
  signupWithGmailDto,
  VerfiyforgotpasswordDto,
} from './dto/auth.dto';
import { LoginBodyDto } from './dto/auth.dto';

@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
  }),
)
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('/signup')
  signup(@Body() body: SignupBodyDto) {
    return this.authService.signup(body);
  }

  @Post('/login')
  login(@Body() body: LoginBodyDto) {
    return this.authService.login(body);
  }

  @Post('/resend-confirm-email')
  resendConfirmEmail(@Body() body: sendConfirmEmailOtpBodyDto) {
    return this.authService.resendConfirmEmail(body);
  }

  @Post('/confirm-email')
  ConfirmEmail(@Body() body: ConfirmEmailOtpBodyDto) {
    return this.authService.ConfirmEmail(body);
  }

  @Post('/signupWithGmail')
  signupWithGmail(@Body() body: signupWithGmailDto) {
    return this.authService.signupWithGmail(body);
  }
  @Post('/loginWithGmail')
  loginWithGmail(@Body() body: signupWithGmailDto) {
    return this.authService.loginWithGmail(body);
  }

  @Post('/send-forgot-password')
  sendforgotpassword(@Body() body: SendforgotpasswordDto) {
    return this.authService.sendforgotpassword(body);
  }
  @Post('/verfiy-forgot-password')
  verifyforgotpassword(@Body() body: VerfiyforgotpasswordDto) {
    return this.authService.verfiyforgotpassword(body);
  }
  @Post('/reset-forgot-password')
  resetforgotpassword(@Body() body: resetforgotpasswordDto) {
    return this.authService.resetforgotpassword(body);
  }
}
