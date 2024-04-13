import { ForbiddenException, Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { AccountStatus, AccountType, Prisma, User } from '@prisma/client'
import { getHash, validatePassword } from '../helpers/auth.helper'
import { getFormattedString } from '../helpers/common.helper'
import { includeFields } from '../helpers/prisma.helper'
import { getRandomNumbers } from '../helpers/random.helper'
import { RegisterDto } from '../schema/auth.schema'
import { CommonService } from './common.service'
import { DbClientService } from './db-client.service'
import { SmtpService } from './smtp.service'

@Injectable()
export class UsersService {
  constructor(
    private commonService: CommonService,
    private dbClientService: DbClientService,
    private configService: ConfigService,
    private smtpService: SmtpService,
  ) {}

  async getUsersByQuery(
    where: Prisma.UserWhereInput,
    select: Prisma.UserSelect = null,
  ) {
    const users = await this.dbClientService.user.findMany({
      where,
      select,
    })
    return users
  }

  async getUserById(
    type: AccountType,
    userId: string,
    select: Prisma.UserSelect = null,
  ) {
    const user = await this.dbClientService.user.findUnique({
      where: {
        type,
        id: userId,
      },
      select,
    })
    return user
  }

  async getUserByUsername(
    type: AccountType,
    username: string,
    select: Prisma.UserSelect = null,
  ) {
    const user = await this.dbClientService.user.findUnique({
      where: {
        type,
        username,
      },
      select,
    })
    return user
  }

  async getUserByEmail(type: AccountType, username: string, email: string) {
    const user = await this.dbClientService.user.findFirst({
      where: {
        type,
        username,
        email,
      },
    })
    return user
  }

  async setLastLoggedInAt(userId: string, ip: string, now: Date) {
    const updateUser = await this.dbClientService.user.update({
      where: { id: userId },
      data: {
        loginFailedTimes: 0,
        lastLoggedInAt: now,
        lastLoggedInIp: ip,
      },
    })
    return updateUser
  }

  async updateLoginFailedTimes(
    id: string,
    loginFailedTimes: number,
    status: AccountStatus,
    ip: string,
    now: Date,
  ) {
    await this.dbClientService.user.update({
      where: { id },
      data: {
        status,
        loginFailedTimes,
        lastLoggedInAt: now,
        lastLoggedInIp: ip,
      },
    })
  }

  async unlockUser(id: string) {
    await this.dbClientService.user.update({
      where: { id },
      data: {
        status: AccountStatus.Enabled,
        loginFailedTimes: 0,
      },
    })
  }

  async sendForgotPasswordEmail(webDomain: string, user: User) {
    if (user.sendForgotCodeAt) {
      const diff = this.commonService
        .getDateJs()
        .diff(user.sendForgotCodeAt, 'minutes')
      if (diff < 1) {
        throw new ForbiddenException(
          'You cannot resend verification email within one minute',
        )
      }
    }
    const code = getRandomNumbers(6)
    const pathPattern = this.configService.get<string>(
      'ADMIN_RESET_PASSWORD_URL',
    )
    const url = getFormattedString(pathPattern, {
      webDomain,
      userId: `${user.id}`,
      code,
    })
    const subject =
      'Reset password (This is an automatic email sent by the system, please do not reply directly)'
    const body = `<p>Your account is: <b>${user.username}</b></p>
  <p>Please click the link below to reset your password.</p>
  <p><a href="${url}">${url}</a></p>`
    await this.smtpService.send(user.email, subject, body)
    await this.updateForgotCodeAt(user.id, code)
  }

  private async updateForgotCodeAt(userId: string, code: string) {
    const now = this.commonService.getDate()
    await this.dbClientService.user.update({
      where: { id: userId },
      data: {
        forgotCode: code,
        sendForgotCodeAt: now,
      },
    })
  }

  async getUserByForgotCode(userId: string, forgotCode: string) {
    const where: Prisma.UserWhereInput = {
      id: userId,
      forgotCode,
      sendForgotCodeAt: { not: null },
    }
    const user = await this.dbClientService.user.findFirst({
      where,
      select: {
        forgotCode: true,
      },
    })
    return user
  }

  async registerUser(registerDto: RegisterDto) {
    const isUsernameAvailable = await this.commonService.checkAvailable(
      this.dbClientService.user,
      'username',
      registerDto.username,
    )
    if (!isUsernameAvailable) {
      throw new ForbiddenException('Username already exists')
    }
    validatePassword(
      registerDto.username,
      registerDto.password,
      registerDto.confirmPassword,
    )
    const now = this.commonService.getDate()
    const hashedPassword = getHash(registerDto.password)
    const newUser = await this.dbClientService.user.create({
      data: {
        type: AccountType.Admin,
        username: registerDto.username,
        hashedPassword,
        secondHashedPassword: null,
        thirdHashedPassword: null,
        name: registerDto.name,
        email: registerDto.email,
        phoneNumber: registerDto.phoneNumber,
        lastLoggedInAt: null,
        lastLoggedInIp: null,
        loginFailedTimes: 0,
        lastPasswordChangedAt: null,
        status: AccountStatus.Reviewing,
        createdAt: now,
        updatedAt: now,
      },
    })
    return {
      id: newUser.id,
      username: newUser.username,
      name: newUser.name,
      email: newUser.email,
      phoneNumber: newUser.phoneNumber,
    }
  }

  async getUserIfRefreshTokenMatches(
    type: AccountType,
    refreshToken: string,
    userId: string,
  ) {
    const select: Prisma.UserSelect = {
      ...includeFields('User', ['id', 'username', 'name', 'status']),
    }
    const user = await this.getUserById(type, userId, select)
    if (!user || user.status !== AccountStatus.Enabled) {
      return null
    }
    const refreshTokens = await this.dbClientService.refreshToken.findMany({
      where: {
        userId: user.id,
      },
    })
    const hasRefreshToken = refreshTokens.some(
      (x) => x.refreshToken === refreshToken,
    )
    if (hasRefreshToken) {
      return user
    }
    return null
  }

  async removeRefreshToken(refreshToken: string, userId: string) {
    const now = this.commonService.getDate()
    await this.dbClientService.refreshToken.deleteMany({
      where: {
        userId,
        expiredAt: { lte: now },
      },
    })
    await this.dbClientService.refreshToken.deleteMany({
      where: {
        userId,
        refreshToken,
      },
    })
  }

  async createCurrentRefreshToken(
    ip: string,
    refreshToken: string,
    expiredAt: Date,
    userId: string,
  ) {
    const now = this.commonService.getDate()
    await this.dbClientService.refreshToken.deleteMany({
      where: {
        userId,
        expiredAt: { lte: now },
      },
    })
    await this.dbClientService.refreshToken.create({
      data: {
        refreshToken,
        ip,
        user: {
          connect: { id: userId },
        },
        createdAt: now,
        expiredAt,
      },
    })
  }
}
