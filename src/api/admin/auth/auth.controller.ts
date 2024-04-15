import {
  Body,
  Controller,
  ForbiddenException,
  NotFoundException,
  Post,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { AccountType, User } from '@prisma/client'
import { Request } from 'express'
import * as requestIp from 'request-ip'
import {
  getRefreshToken,
  getUser,
  getUserId,
} from '../../../helpers/common.helper'
import { ADMIN_PATH, PROD_MODE } from '../../../models/shared/constants'
import { ZodPipe } from '../../../pipes/zod.pipe'
import {
  ChangePasswordDto,
  ChangePasswordSchema,
  LoginDto,
  LoginSchema,
  RegisterDto,
  RegisterSchema,
  ResetPasswordDto,
  ResetPasswordSchema,
  SendForgotCodeDto,
  SendForgotCodeSchema,
} from '../../../schema/auth.schema'
import { UsersService } from '../../../services/users.service'
import { AuthService } from './auth.service'
import { AdminJwtRefreshAuthGuard } from './jwt-refresh.strategy'
import { AdminLocalAuthGuard } from './local.strategy'
import ms = require('ms')

@Controller(`${ADMIN_PATH}/auth`)
export class AdminAuthController {
  constructor(
    private configService: ConfigService,
    private authService: AuthService,
    private usersService: UsersService,
  ) {}

  @Post('login')
  @UseGuards(AdminLocalAuthGuard)
  async login(
    @Req() req: Request,
    @Body(new ZodPipe(LoginSchema())) _: LoginDto,
  ) {
    const ip = requestIp.getClientIp(req)
    const user = getUser(req)
    const data = await this.loginUser(req, user, ip)
    if (data.userInfo.changePasswordRequired) {
      delete data.accessToken
      delete data.accessTokenExpiresIn
    }
    return { data }
  }

  @Post('logout')
  @UseGuards(AdminJwtRefreshAuthGuard)
  async logout(@Req() req: Request) {
    const userId = getUserId(req)
    const refreshCookieName = this.configService.get<string>(
      'ADMIN_REFRESH_COOKIE_NAME',
    )
    if (req.user) {
      const refreshToken = getRefreshToken(req, refreshCookieName)
      await this.usersService.removeRefreshToken(refreshToken, userId)
    }
    req.res.cookie(refreshCookieName, '', {
      httpOnly: true,
      maxAge: 0,
      signed: true,
      secure: process.env.MODE === PROD_MODE,
      sameSite: 'lax',
    })
  }

  @Post('refresh')
  @UseGuards(AdminJwtRefreshAuthGuard)
  async refresh(@Req() req: Request) {
    const ip = requestIp.getClientIp(req)
    const userId = getUserId(req)
    const refreshCookieName = this.configService.get<string>(
      'ADMIN_REFRESH_COOKIE_NAME',
    )
    const refreshToken = getRefreshToken(req, refreshCookieName)
    const data = await this.authService.refreshClient(ip, refreshToken, userId)
    req.res.cookie(refreshCookieName, data.refreshToken, {
      httpOnly: true,
      maxAge: ms(data.refreshTokenExpiresIn),
      signed: true,
      secure: process.env.MODE === PROD_MODE,
      sameSite: 'lax',
    })
    delete data.refreshToken
    delete data.refreshTokenExpiresIn
    return { data }
  }

  @Put('change-password')
  @UseGuards(AdminJwtRefreshAuthGuard)
  async changePassword(
    @Req() req: Request,
    @Body(new ZodPipe(ChangePasswordSchema())) body: ChangePasswordDto,
  ) {
    const ip = requestIp.getClientIp(req)
    const user = await this.authService.validateUser(
      AccountType.Admin,
      body.username,
      body.oldPassword,
      ip,
    )
    if (!user) {
      throw new ForbiddenException('Username or password is incorrect')
    }
    await this.authService.alterPassword(
      user.id,
      body.newPassword,
      body.confirmPassword,
    )
    const data = await this.loginUser(req, user, ip)
    return { data }
  }

  private async loginUser(req: Request, user: User, ip: string) {
    const data = await this.authService.loginClient(user, ip)
    const refreshCookieName = this.configService.get<string>(
      'ADMIN_REFRESH_COOKIE_NAME',
    )
    req.res.cookie(refreshCookieName, data.refreshToken, {
      httpOnly: true,
      maxAge: ms(data.refreshTokenExpiresIn),
      signed: true,
      secure: process.env.MODE === PROD_MODE,
      sameSite: 'lax',
    })
    delete data.refreshToken
    delete data.refreshTokenExpiresIn
    return data
  }

  @Post('register')
  async register(@Body(new ZodPipe(RegisterSchema())) body: RegisterDto) {
    this.usersService.registerUser(body)
  }

  @Post('forgot-password/send')
  async sendForgotPasswordEmail(
    @Body(new ZodPipe(SendForgotCodeSchema()))
    body: SendForgotCodeDto,
  ) {
    const user = await this.usersService.getUserByEmail(
      AccountType.Admin,
      body.username,
      body.email,
    )
    if (!user) {
      throw new NotFoundException('User not found')
    }
    const webDomain = this.configService.get<string>('WEB_DOMAIN')
    return this.usersService.sendForgotPasswordEmail(webDomain, user)
  }

  @Post('forgot-password/reset')
  async resetPassword(
    @Body(new ZodPipe(ResetPasswordSchema())) body: ResetPasswordDto,
  ) {
    const user = await this.usersService.getUserByForgotCode(
      body.userId,
      body.code,
    )
    if (!user) {
      throw new NotFoundException('User not found')
    }
    if (user.forgotCode !== body.code) {
      throw new ForbiddenException('Verification code incorrect')
    }
    await this.authService.alterPassword(
      body.userId,
      body.newPassword,
      body.confirmPassword,
    )
  }
}
