import { generateUniqueUserNameFromEmail } from '@/helpers/generate-unique-username.helper';
import { ConfirmEmailDto } from '@/modules/auth/dtos/confirm-email-address.dto';
import { ConfirmPhoneNumberDto } from '@/modules/auth/dtos/confirm-phone-number.dto';
import { ForgotPasswordDto } from '@/modules/auth/dtos/forgot-email.dto';
import { RequestEmailVerificationDto } from '@/modules/auth/dtos/request-email-verification.dto';
import { ResetPasswordDto } from '@/modules/auth/dtos/reset-password.dto';
import { LoginDto } from '@/modules/auth/dtos/sign-in.dto';
import { SocialSignUpDto } from '@/modules/auth/dtos/social-signup.dto';
import { transformAuthSignup } from '@/modules/auth/transformers/auth-signup.transformer';
import { AuthSignupOutputData } from '@/modules/auth/types/auth-outputs.types';
import { TokenTypeEnum } from '@/modules/auth/types/token.type';
import { MailService } from '@/modules/mail/services/mail.service';
import { Token, TokenDocumentType } from '@common/models/user/token.schema';
import { User, UserDocumentType } from '@common/models/user/user.schema';
import {
  UserAuthMethodEnum,
  UserStatusEnum,
} from '@common/types/user/user.type';
import configuration from '@configs/configuration';
import { lokiLogger } from '@configs/logger/logger.config';
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { convertMinuteToUTC } from '@utils/date.util';
import { generateRandomDigits } from '@utils/random_token.util';
import * as bcrypt from 'bcrypt';
import { randomUUID } from 'crypto';
import * as firebaseAdmin from 'firebase-admin';
import * as jwt from 'jsonwebtoken';
import { Model } from 'mongoose';
import { RequestPhoneNumberVerificationDto } from '../dtos/request-phone-verification';
import { SignUpDto } from '../dtos/sign-up.dto';
import { VerifyCodeDto } from '../dtos/verify-auth-code.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocumentType>,
    @InjectModel(Token.name)
    private readonly tokenModel: Model<TokenDocumentType>,
    private readonly mailService: MailService,
  ) {}

  isUserActive(user: UserDocumentType) {
    if (user.status === UserStatusEnum.INACTIVE) {
      throw new ForbiddenException('User account is disabled');
    }
  }

  async verifyFirebaseToken(token: string): Promise<{
    firstName: string;
    lastName: string;
    picture: string;
    email: string;
  }> {
    try {
      const decodedToken = await firebaseAdmin.auth().verifyIdToken(token);
      const [firstName, lastName] = decodedToken.name.split(' ');
      lokiLogger.info({
        context: `${AuthService.name}#${this.verifyFirebaseToken.name}`,
        message: 'Google token verified successfully',
        email: decodedToken.email,
      });
      return {
        firstName,
        lastName,
        picture: decodedToken.picture,
        email: decodedToken.email.toLowerCase(),
      };
    } catch (err) {
      lokiLogger.error({
        context: `${AuthService.name}#${this.verifyFirebaseToken.name}`,
        message: '[Google] Failed to decode/verify id token',
        err,
      });
      throw new BadRequestException('Failed to complete google signup');
    }
  }

  async socialAuth(data: SocialSignUpDto): Promise<AuthSignupOutputData> {
    const decoded = await this.verifyFirebaseToken(data.token);
    const email = decoded.email;

    const userName = await generateUniqueUserNameFromEmail(
      this.userModel,
      decoded.email,
    );

    let user = await this.userModel.findOne({
      $or: [
        { email: email, userType: data.userType },
        { userName, userType: data.userType },
      ],
    });

    if (!user) {
      user = await this.userModel.create({
        firstName: decoded.firstName ?? '-',
        lastName: decoded.lastName ?? '-',
        email,
        userName,
        avatarUrl: decoded.picture,
        isEmailVerified: true,
        authMethod: UserAuthMethodEnum.SOCIAL,
      });
    } else {
      lokiLogger.info({
        context: `${AuthService.name}#${this.socialAuth.name}`,
        message: 'User already exists and is logged in via social',
        email,
      });
    }

    const token = this.generateAuthToken({
      id: user.id,
      email: user.email,
    });

    lokiLogger.info({
      context: `${AuthService.name}#${this.socialAuth.name}`,
      message: 'Social signup completed',
      email,
    });

    this.isUserActive(user);
    return transformAuthSignup(user, token);
  }

  async signUpUser(data: SignUpDto): Promise<AuthSignupOutputData> {
    try {
      const userName = await generateUniqueUserNameFromEmail(
        this.userModel,
        data.email,
      );
      const password = data.password ?? Date.now();

      const existingUser = await this.userModel.findOne(
        {
          $or: [
            { email: data.email.toLowerCase(), userType: data.userType },
            { userName: userName.toLowerCase(), userType: data.userType },
          ],
        },
        { _id: 1, email: 1, userName: 1 },
      );
      if (existingUser) {
        lokiLogger.error({
          context: `${AuthService.name}#${this.signUpUser.name}`,
          message: 'User already exists and tried to sign up again',
          data,
        });
        throw new BadRequestException('User already exists');
      }

      const user = await this.userModel.create({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email.toLowerCase(),
        userName: userName.toLowerCase(),
        isEmailVerified: false,
        password,
        authMethod: UserAuthMethodEnum.EMAIL,
        userType: data.userType,
      });

      await this.sendEmailVerification(user);

      const token = this.generateAuthToken({
        id: user.id,
        email: user.email,
      });

      lokiLogger.info({
        context: `${AuthService.name}#${this.signUpUser.name}`,
        message: 'New User Signup',
        data,
      });

      return transformAuthSignup(user, token);
    } catch (err) {
      lokiLogger.error({
        context: `${AuthService.name}#${this.signUpUser.name}`,
        message: 'Failed to sign up user',
        err,
        data,
      });
      throw err;
    }
  }

  async confirmEmail(dto: ConfirmEmailDto) {
    const errorMessage = 'Invalid or expired token';

    const user = await this.userModel.findOne({
      email: dto.email.toLowerCase(),
      userType: dto.userType,
    });
    if (!user) throw new BadRequestException(errorMessage);
    if (user.isEmailVerified) return { message: 'Email verified successfully' };

    const token = await this.tokenModel.findOne({
      userId: user.id,
      token: dto.token,
      type: TokenTypeEnum.EMAIL_CONFIRM,
    });
    if (!token) throw new BadRequestException(errorMessage);
    if (Date.now() > token.expiresAt)
      throw new BadRequestException(errorMessage);

    user.isEmailVerified = true;
    await user.save();
    await token.deleteOne();

    lokiLogger.info({
      context: `${AuthService.name}#${this.confirmEmail.name}`,
      message: 'Email verified successfully',
      email: user.email,
    });

    return { message: 'Email verified successfully' };
  }

  async confirmPhoneNumber(dto: ConfirmPhoneNumberDto) {
    const errorMessage = 'Invalid or expired token';

    const user = await this.userModel.findOne({ phoneNumber: dto.phoneNumber });
    if (!user) throw new BadRequestException(errorMessage);
    if (user.isPhoneNumberVerified)
      return { message: 'Phone verified successfully' };

    const token = await this.tokenModel.findOne({
      userId: user.id,
      token: dto.token,
      type: TokenTypeEnum.EMAIL_CONFIRM, // TODO: Implement SMS service
    });
    if (!token) throw new BadRequestException(errorMessage);
    if (Date.now() > token.expiresAt)
      throw new BadRequestException(errorMessage);

    user.isPhoneNumberVerified = true;
    await user.save();
    await token.deleteOne();

    lokiLogger.info({
      context: `${AuthService.name}#${this.confirmPhoneNumber.name}`,
      message: 'Phone number verified successfully',
      phoneNumber: dto.phoneNumber,
    });

    return { message: 'Phone verified successfully' };
  }

  async login(dto: LoginDto) {
    const user = await this.userModel.findOne(
      { email: dto.email.toLowerCase(), userType: dto.userType },
      {
        password: 1,
        email: 1,
        firstName: 1,
        is2FAEnabled: 1,
        isActive: 1,
        userType: 1,
      },
    );

    if (!user || !user?.password)
      throw new UnauthorizedException('Invalid credentials');

    const isPasswordValid = await bcrypt.compare(dto.password, user.password);
    if (!isPasswordValid)
      throw new UnauthorizedException('Invalid credentials');

    // If 2FA is enabled, generate code and send email
    if (user.is2FAEnabled) {
      const code = generateRandomDigits(5);

      await this.tokenModel.create({
        userId: user.id,
        token: code,
        type: TokenTypeEnum.TWO_FACTOR,
        expiresAt: new Date(Date.now() + convertMinuteToUTC(10)),
      });

      this.mailService.sendSimpleMail({
        recipientFirstName: user.firstName,
        recipientEmail: user.email,
        mailHtmlBody: `Your 2FA code is: ${code}`,
        mailSubject: 'Your Two-Factor Authentication Code',
      });

      lokiLogger.info({
        context: `${AuthService.name}#${this.login.name}`,
        message: '2FA code sent via email',
        userId: user.id,
        email: user.email,
      });

      return { message: '2FA code sent to email' };
    }

    // If no 2FA, issue token directly
    const token = this.generateAuthToken({
      id: user.id,
      email: user.email,
    });

    lokiLogger.info({
      context: `${AuthService.name}#${this.login.name}`,
      message: 'Login successful',
      userId: user.id,
      email: user.email,
    });

    this.isUserActive(user);
    return transformAuthSignup(user, token);
  }

  async verifyAuthCode(data: VerifyCodeDto) {
    const { email, code, userType, tokenType } = data;

    const user = await this.userModel.findOne({
      email: email.toLowerCase(),
      userType,
    });
    if (!user) throw new BadRequestException('User not found');

    const tokenDoc = await this.tokenModel.findOne({
      userId: user.id,
      token: code,
      type: tokenType,
    });
    if (!tokenDoc) throw new BadRequestException('Invalid or expired code');
    if (Date.now() > tokenDoc.expiresAt)
      throw new BadRequestException('Invalid or expired code');

    return { message: 'Code verified successfully' };
  }

  async verifyTwoFactor(email: string, code: string) {
    const user = await this.userModel.findOne({ email: email.toLowerCase() });
    if (!user) throw new UnauthorizedException('User not found');
    if (!user.is2FAEnabled)
      throw new BadRequestException('2FA is not enabled for this user');

    const tokenDoc = await this.tokenModel.findOne({
      userId: user.id,
      token: code,
      type: TokenTypeEnum.TWO_FACTOR,
    });
    if (!tokenDoc) throw new UnauthorizedException('Invalid or expired code');
    if (Date.now() > tokenDoc.expiresAt)
      throw new UnauthorizedException('Invalid or expired code');

    await this.tokenModel.deleteMany({
      userId: user.id,
      type: TokenTypeEnum.TWO_FACTOR,
    });

    const token = this.generateAuthToken({ id: user.id, email: user.email });

    lokiLogger.info({
      context: `${AuthService.name}#${this.verifyTwoFactor.name}`,
      message: '2FA verified, login successful',
      userId: user.id,
      email: user.email,
    });

    this.isUserActive(user);
    return transformAuthSignup(user, token);
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    lokiLogger.info({
      context: `${AuthService.name}#${this.forgotPassword.name}`,
      message: 'Password reset requested',
      email: dto.email.toLowerCase(),
    });

    const user = await this.userModel.findOne({
      email: dto.email.toLowerCase(),
      userType: dto.userType,
    });
    if (!user) throw new BadRequestException('User not found');

    const code = generateRandomDigits(5);
    await this.tokenModel.create({
      userId: user.id,
      token: code,
      type: TokenTypeEnum.PASSWORD_RESET,
      expiresAt: new Date(Date.now() + convertMinuteToUTC(15)),
    });

    await this.mailService.sendSimpleMail({
      recipientFirstName: user.firstName,
      recipientEmail: user.email,
      mailHtmlBody: code,
      mailSubject: 'Password reset code',
    });

    lokiLogger.info({
      context: `${AuthService.name}#${this.forgotPassword.name}`,
      message: 'Password reset code sent via email',
      email: user.email,
    });

    return { message: 'Password reset code sent' };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const user = await this.userModel.findOne({
      email: dto.email.toLowerCase(),
      userType: dto.userType,
    });
    if (!user) throw new BadRequestException('User not found');

    const tokenDoc = await this.tokenModel.findOne({
      userId: user.id,
      token: dto.code,
      type: TokenTypeEnum.PASSWORD_RESET,
    });
    if (!tokenDoc) throw new BadRequestException('Invalid or expired token');
    if (Date.now() > tokenDoc.expiresAt)
      throw new BadRequestException('Invalid or expired token');

    user.password = dto.password;
    await user.save();

    await this.tokenModel.deleteMany({
      userId: user.id,
      type: TokenTypeEnum.PASSWORD_RESET,
    });

    lokiLogger.info({
      context: `${AuthService.name}#${this.resetPassword.name}`,
      message: 'Password reset successfully',
      userId: user.id,
      email: user.email,
    });

    return { message: 'Password reset successfully' };
  }

  private generateAuthToken(data: { id: string; email: string }): string {
    return jwt.sign(
      {
        expires: configuration().JWT_EXPIRY,
        issuer: 'tara-api',
        sub: data.id,
        iat: Math.floor(Date.now() / 1000),
        jti: randomUUID(),
      },
      configuration().JWT_SECRET,
    );
  }

  async sendEmailVerification(user: UserDocumentType) {
    lokiLogger.info({
      context: `${AuthService.name}#${this.sendEmailVerification.name}`,
      message: 'User created',
      userId: user.id,
      email: user.email,
    });

    const code = generateRandomDigits(5);
    void this.tokenModel.create({
      userId: user.id,
      type: TokenTypeEnum.EMAIL_CONFIRM,
      token: code,
      expiresAt: new Date(Date.now() + convertMinuteToUTC(5)),
    });

    void this.mailService.sendSimpleMail({
      recipientFirstName: user.userName,
      recipientEmail: user.email,
      mailHtmlBody: code,
      mailSubject: 'Verify your email',
    });

    lokiLogger.info({
      context: `${AuthService.name}#${this.sendEmailVerification.name}`,
      message: 'Email confirmation code sent',
      email: user.email,
    });
  }

  async sendPhoneVerification(user: UserDocumentType) {
    // TODO: Use sms when available

    lokiLogger.info({
      context: `${AuthService.name}#${this.sendPhoneVerification.name}`,
      message: 'User created',
      userId: user.id,
      email: user.email,
    });

    const code = generateRandomDigits(5);
    void this.tokenModel.create({
      userId: user.id,
      type: TokenTypeEnum.PHONE_CONFIRM,
      token: code,
      expiresAt: new Date(Date.now() + convertMinuteToUTC(5)),
    });

    void this.mailService.sendSimpleMail({
      recipientFirstName: user.userName,
      recipientEmail: user.email,
      mailHtmlBody: code,
      mailSubject: 'Verify your phone number',
    });

    lokiLogger.info({
      context: `${AuthService.name}#${this.sendPhoneVerification.name}`,
      message: 'Phone confirmation code sent',
      email: user.email,
    });
  }

  async requestEmailVerification(dto: RequestEmailVerificationDto) {
    const message = { message: 'Verification email sent successfully' };

    const user = await this.userModel.findOne({
      email: dto.email.toLowerCase(),
      userType: dto.userType,
    });
    if (!user) return message;

    await this.sendEmailVerification(user);
    return message;
  }

  async requestPhoneVerification(dto: RequestPhoneNumberVerificationDto) {
    const message = { message: 'Verification sms sent successfully' };

    const user = await this.userModel.findOne({
      phoneNumber: dto.phone.toLowerCase(),
      userType: dto.userType,
    });
    if (!user) return message;

    await this.sendPhoneVerification(user);
    return message;
  }

  async isUserNameAvailable(userName: string) {
    const isDuplicate = await this.userModel.exists({
      userName: userName.toLowerCase(),
    });
    if (isDuplicate) throw new BadRequestException('This username is taken');

    return { message: 'Username available' };
  }
}
