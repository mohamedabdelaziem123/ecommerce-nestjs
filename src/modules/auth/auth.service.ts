import {
  ConflictException,
  Injectable,
  BadRequestException,
  HttpException,
  NotFoundException,
} from '@nestjs/common';
import {
  ConfirmEmailOtpBodyDto,
  resetforgotpasswordDto,
  sendConfirmEmailOtpBodyDto,
  SendforgotpasswordDto,
  SignupBodyDto,
  signupWithGmailDto,
  VerfiyforgotpasswordDto,
} from './dto/auth.dto';
import {
  compareHash,
  EmailTemplate,
  generateHash,
  IResponse,
} from 'src/common';
import { User, type HUserDocument } from 'src/DB/model';

import { otpEnum, providerEnum } from 'src/common/enums';
import { OtpRepository, UserRepository } from 'src/DB';

import { LoginBodyDto } from './dto/auth.dto';

import { EventEmitter2 } from '@nestjs/event-emitter';

import { Types } from 'mongoose';
import { LoginResponse } from './entities/auth.entity';
import { tokenService } from 'src/common/services/token.service';
import { OAuth2Client, type TokenPayload } from 'google-auth-library';
import { NextFunction, Request, Response } from 'express';
import { MailOptions } from 'nodemailer/lib/json-transport';

@Injectable()
export class AuthService {
  constructor(
    private UserRepository: UserRepository,
    private emailEvent: EventEmitter2,
    private OtpRepository: OtpRepository,
    private tokenService: tokenService,
  ) {}

  private async verfiySignupWithGmail(idToken: string): Promise<TokenPayload> {
    const client = new OAuth2Client();
    const ticket = await client.verifyIdToken({
      idToken,
      audience: process.env.CLIENT_ID as string,
    });
    const payload: TokenPayload | undefined = ticket.getPayload();
    if (!payload?.email_verified) {
      throw new BadRequestException('error not verfied account');
    }

    return payload;
  }
  signupWithGmail = async (
    body: signupWithGmailDto,
  ): Promise<IResponse<LoginResponse>> => {
    const { idToken }: signupWithGmailDto = body;

    const { family_name, email, given_name, picture }: TokenPayload =
      await this.verfiySignupWithGmail(idToken);

    const user: HUserDocument | null = await this.UserRepository.findOne({
      filter: { email },
    });

    if (user) {
      if (user.provider == providerEnum.google) {
        return await this.loginWithGmail(body);
      }

      throw new ConflictException('sorry email already exist');
    }

    const newUser = await this.UserRepository.createUser({
      data: [
        {
          firstName: given_name as string,
          email: email as string,
          lastName: family_name as string,
          provider: providerEnum.google,
          profileImage: picture as string,
        },
      ],
    });

    const credentials = await this.tokenService.generateLoginCredentials(
      newUser as any,
    );
    // console.log('============');

    return { message: 'done sign up successfully', data: { credentials } };
  };

  loginWithGmail = async (
    body: signupWithGmailDto,
  ): Promise<IResponse<LoginResponse>> => {
    const { idToken }: signupWithGmailDto = body;

    const { email }: TokenPayload = await this.verfiySignupWithGmail(idToken);

    const user: HUserDocument | null = await this.UserRepository.findOne({
      filter: { email, provider: providerEnum.google },
    });

    if (!user) {
      throw new NotFoundException('sorry email not exist');
    }

    const credentials = await this.tokenService.generateLoginCredentials(
      user as any,
    );
    // console.log('============');

    return { message: 'done sign up successfully', data: { credentials } };
  };

  sendforgotpassword = async (
    body: SendforgotpasswordDto,
  ): Promise<IResponse> => {
    const { email }: SendforgotpasswordDto = body;

    const user: HUserDocument | null = await this.UserRepository.findOne({
      filter: {
        email,
        provider: providerEnum.system,
        confirmedAt: { $exists: true },
      },
    });

    if (!user) {
      throw new NotFoundException('sorry in-valid email');
    }

    const otp: string = await this.generateOtp(
      user._id,
      otpEnum.forgotpassword,
    );

    this.emailEvent.emit(
      otpEnum.forgotpassword,
      {
        to: email,
        subject: 'reseting your password',
        from: 'MOHAMED ABDELAZIEM',
      },
      { title: 'forgot password', otp },
    );

    return { message: 'done otp sent successfully' };
  };

  verfiyforgotpassword = async (
    body: VerfiyforgotpasswordDto,
  ): Promise<IResponse> => {
    const { email, otp }: VerfiyforgotpasswordDto = body;

    const user: HUserDocument | null = await this.UserRepository.findOne({
      filter: { email, confirmedAt: { $exists: true } },
      options: {
        populate: [{ path: 'otp', match: { type: otpEnum.forgotpassword } }],
      },
    });

    if (!user) {
      throw new NotFoundException(
        'email not found please enter a valid email ',
      );
    }

    if (
      !user.otp?.length ||
      !(await compareHash({ plainText: otp, hash: user.otp[0].code }))
    ) {
      throw new BadRequestException('expired or wrong otp please try again ');
    }

    await this.OtpRepository.deleteOne({
      filter: { _id: user.otp[0]._id },
    });

    return { message: 'done otp verfied successfully' };
  };

  resetforgotpassword = async (
    body: resetforgotpasswordDto,
  ): Promise<IResponse> => {
    const { email, password }: resetforgotpasswordDto = body;

    const user: HUserDocument | null = await this.UserRepository.findOne({
      filter: {
        email,
        provider: providerEnum.system,
        confirmedAt: { $exists: true },
      },
    });
    if (!user) {
      throw new NotFoundException('sorry in-valid email or provider');
    }

    user.password = password;
    user.changeCredientialTime = new Date();

    await user.save();

    return { message: 'done password reset successfully' };
  };

  ////////////////////////////////////////////////////////////////////////////////////////
  ////////////////////////////////////////////////////////////////////////////////////////
  ////////////////////////////////////////////////////////////////////////////////////////

  ////////////////////////////////////////////////////////////////////////////////////////
  async login(body: LoginBodyDto): Promise<IResponse<LoginResponse>> {
    const { email, password } = body;
    const user: HUserDocument | null = await this.UserRepository.findOne({
      filter: { email, confirmedAt: { $exists: true } },
    });

    if (!user) {
      throw new BadRequestException('in-valid email please try again');
    }

    if (
      !(await compareHash({
        hash: user.password,
        plainText: password,
      }))
    ) {
      throw new BadRequestException('wrong password please try again');
    }

    const credentials: { access_token: string; refresh_token: string } =
      await this.tokenService.generateLoginCredentials(user as any);

    return {
      message: 'done login ',
      data: { credentials },
    };
  }

  private async generateOtp(
    userId: Types.ObjectId,
    type: otpEnum,
  ): Promise<string> {
    const code: string = String(Math.floor(100000 + Math.random() * 900000));
    await this.OtpRepository.createOtp({
      data: [
        {
          code,
          expiredAt: new Date(Date.now() + 1 * 60 * 1000),
          type,
          createdBy: userId,
        },
      ],
    });
    return code;
  }

  async signup(body: SignupBodyDto): Promise<IResponse> {
    const { username, email, password, address, phone }: SignupBodyDto = body;

    const userExists: HUserDocument | null = await this.UserRepository.findOne({
      filter: { email },
    });

    if (userExists) {
      throw new ConflictException('email already exists');
    }

    await this.UserRepository.createUser({
      data: [
        {
          username,
          email,
          password,
          address,
          phone,
          provider: providerEnum.system,
        },
      ],
    });

    const User: HUserDocument | null = await this.UserRepository.findOne({
      filter: { email },
    });

    const otp: string = await this.generateOtp(
      (User as HUserDocument)._id,
      otpEnum.confirmEmail,
    );

    this.emailEvent.emit(
      otpEnum.confirmEmail,
      {
        to: email,
        subject: 'confirming your email',
        from: 'MOHAMED ABDELAZIEM',
      },
      { title: 'email confirmation', otp },
    );

    return { message: 'done sign up successfully' };
  }

  async resendConfirmEmail(body: sendConfirmEmailOtpBodyDto): Promise<IResponse> {
    const { email } = body;
    const user: HUserDocument | null = await this.UserRepository.findOne({
      filter: { email, confirmedAt: { $exists: false } },
      options: {
        populate: [{ path: 'otp', match: { type: otpEnum.confirmEmail } }],
      },
    });

    if (!user) {
      throw new NotFoundException(
        'email not found please enter a valid email or already confirmed',
      );
    }

    if (user.otp?.length) {
      throw new NotFoundException('you already have a valid otp');
    }

    const otp: string = await this.generateOtp(
      (user as any)._id,
      otpEnum.confirmEmail,
    );

    this.emailEvent.emit(
      otpEnum.confirmEmail,
      {
        to: email,
        subject: 'confirming your email',
        from: 'MOHAMED ABDELAZIEM',
      },
      { title: 'email confirmation', otp },
    );
    return { message: 'otp sent to your email' };
  }

  async ConfirmEmail(body: ConfirmEmailOtpBodyDto): Promise<IResponse> {
    const { email, code } = body;
    const user: HUserDocument | null = await this.UserRepository.findOne({
      filter: { email, confirmedAt: { $exists: false } },
      options: {
        populate: [{ path: 'otp', match: { type: otpEnum.confirmEmail } }],
      },
    });

    if (!user) {
      throw new NotFoundException(
        'email not found please enter a valid email or already confirmed',
      );
    }

    if (
      !user.otp?.length ||
      !(await compareHash({ plainText: code, hash: user.otp[0].code }))
    ) {
      throw new BadRequestException('expired or wrong otp please try again ');
    }

    await this.OtpRepository.deleteOne({
      filter: { _id: user.otp[0]._id },
    });

    user.confirmedAt = new Date();
    await user.save();

    return { message: ' email confirmed successfully' };
  }
}
