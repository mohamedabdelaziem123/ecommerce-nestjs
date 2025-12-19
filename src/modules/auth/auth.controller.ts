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
import { IResponse, successResponse } from 'src/common';
import { LoginResponse } from './entities/auth.entity';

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
  async signup(@Body() body: SignupBodyDto): Promise<IResponse> {
    const Response = await this.authService.signup(body);
    return successResponse(Response);
  }

  @Post('/login')
  async login(@Body() body: LoginBodyDto): Promise<IResponse<LoginResponse>> {
    const Response = await this.authService.login(body);
    return successResponse(Response);
  }

  @Post('/resend-confirm-email')
  async resendConfirmEmail(
    @Body() body: sendConfirmEmailOtpBodyDto,
  ): Promise<IResponse> {
    const Response = await this.authService.resendConfirmEmail(body);
    return successResponse(Response);
  }

  @Post('/confirm-email')
  async ConfirmEmail(@Body() body: ConfirmEmailOtpBodyDto): Promise<IResponse> {
    const Response = await this.authService.ConfirmEmail(body);
    return successResponse(Response);
  }

  @Post('/signupWithGmail')
  async signupWithGmail(
    @Body() body: signupWithGmailDto,
  ): Promise<IResponse<LoginResponse>> {
    const Response = await this.authService.signupWithGmail(body);
    return successResponse(Response);
  }
  @Post('/loginWithGmail')
  async loginWithGmail(
    @Body() body: signupWithGmailDto,
  ): Promise<IResponse<LoginResponse>> {
    const Response = await this.authService.loginWithGmail(body);
    return successResponse(Response);
  }

  @Post('/send-forgot-password')
  async sendforgotpassword(
    @Body() body: SendforgotpasswordDto,
  ): Promise<IResponse> {
    const Response = await this.authService.sendforgotpassword(body);
    return successResponse(Response);
  }
  @Post('/verfiy-forgot-password')
  async verifyforgotpassword(
    @Body() body: VerfiyforgotpasswordDto,
  ): Promise<IResponse> {
    const Response = await this.authService.verfiyforgotpassword(body);
    return successResponse(Response);
  }
  @Post('/reset-forgot-password')
  async resetforgotpassword(
    @Body() body: resetforgotpasswordDto,
  ): Promise<IResponse> {
    const Response = await this.authService.resendConfirmEmail(body);
    return successResponse(Response);
  }
}
