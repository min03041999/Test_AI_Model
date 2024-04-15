import { ForbiddenException, Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { JwtService } from '@nestjs/jwt'
import { AccountStatus, AccountType, Prisma, User } from '@prisma/client'
import {
  compareHash,
  getHash,
  validatePassword,
} from '../../../helpers/auth.helper'
import { includeFields } from '../../../helpers/prisma.helper'
import { isNullOrEmpty } from '../../../helpers/util.helper'
import {
  PASSWORD_AUTO_EXPIRATION_ENABLED,
  PASSWORD_UNIQUE_CHECK_ENABLED,
} from '../../../models/shared/constants'
import { CommonService } from '../../../services/common.service'
import { DbClientService } from '../../../services/db-client.service'
import { UsersService } from '../../../services/users.service'
import ms = require('ms')

@Injectable()
export class AuthService {
  constructor(
    private dbClientService: DbClientService,
    private commonService: CommonService,
    private configService: ConfigService,
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async validateUser(
    type: AccountType,
    username: string,
    password: string,
    ip: string,
  ) {
    const select: Prisma.UserSelect = {
      ...includeFields('User', [
        'id',
        'username',
        'name',
        'status',
        'hashedPassword',
        'loginFailedTimes',
        'lastLoggedInAt',
        'lastPasswordChangedAt',
      ]),
    }
    const user = await this.usersService.getUserByUsername(
      type,
      username,
      select,
    )
    if (!user) {
      throw new ForbiddenException('Username or password is incorrect')
    }
    switch (user.status) {
      case AccountStatus.Locked:
        const nowJs = this.commonService.getDateJs()
        const minutes = nowJs.diff(user.lastLoggedInAt, 'minutes', true)
        const isAbleToUnlock = minutes > 15
        if (isAbleToUnlock) {
          await this.usersService.unlockUser(user.id)
        } else {
          throw new ForbiddenException(
            'account is locked, please try again later',
          )
        }
        break
      case AccountStatus.Reviewing:
        throw new ForbiddenException('Account is reviewing')
      case AccountStatus.Disabled:
        throw new ForbiddenException('Account is disabled')
    }
    if (user && user.hashedPassword) {
      const isPasswordMatching = await compareHash(
        password,
        user.hashedPassword,
      )
      if (isPasswordMatching) {
        return user
      } else {
        const loginFailedTimes = user.loginFailedTimes + 1
        const status =
          loginFailedTimes === 3 ? AccountStatus.Locked : AccountStatus.Enabled
        const now = this.commonService.getDate()
        await this.usersService.updateLoginFailedTimes(
          user.id,
          loginFailedTimes,
          status,
          ip,
          now,
        )
      }
    }
    return null
  }

  async loginClient(user: User, ip: string) {
    let changePasswordRequired = isNullOrEmpty(user.lastPasswordChangedAt)
    if (!changePasswordRequired) {
      if (PASSWORD_AUTO_EXPIRATION_ENABLED) {
        const days = this.commonService
          .getDateJs()
          .diff(user.lastPasswordChangedAt, 'days')
        const isExpired = days > 90
        if (isExpired) {
          changePasswordRequired = true
        }
      }
    }
    const userInfo = {
      id: user.id,
      name: user.name,
      status: user.status,
      changePasswordRequired,
    }
    const payload = {
      id: user.id,
      username: user.username,
    }
    const result = await this.getTokens(ip, payload)
    const now = this.commonService.getDate()
    await this.usersService.setLastLoggedInAt(user.id, ip, now)
    return { ...result, userInfo }
  }

  async refreshClient(ip: string, refreshToken: string, userId: string) {
    const user = await this.usersService.getUserIfRefreshTokenMatches(
      AccountType.Admin,
      refreshToken,
      userId,
    )
    const userInfo = {
      id: user.id,
      name: user.name,
      status: user.status,
    }
    const payload = {
      id: user.id,
      username: user.username,
    }
    const result = await this.getTokens(ip, payload)
    return { ...result, userInfo }
  }

  async getTokens(
    ip: string,
    payload: {
      id: string
      username: string
    },
  ) {
    const { accessToken, accessTokenExpiresIn } = this.getAccessToken(payload)
    const { refreshToken, refreshTokenExpiresIn } =
      this.getRefreshToken(payload)
    const expiredAt = new Date(Date.now() + ms(refreshTokenExpiresIn))
    await this.usersService.createCurrentRefreshToken(
      ip,
      refreshToken,
      expiredAt,
      payload.id,
    )
    const result = {
      accessToken,
      accessTokenExpiresIn,
      refreshToken,
      refreshTokenExpiresIn,
    }
    return result
  }

  getAccessToken(payload: { id: string; username: string }) {
    const accessTokenExpiresIn = this.configService.get<string>(
      'ADMIN_JWT_ACCESS_TOKEN_EXPIRATION_TIME',
    )
    const accessToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('ADMIN_JWT_ACCESS_TOKEN_SECRET'),
      expiresIn: accessTokenExpiresIn,
    })
    return { accessToken, accessTokenExpiresIn }
  }

  getRefreshToken(payload: { id: string; username: string }) {
    const refreshTokenExpiresIn = this.configService.get<string>(
      'ADMIN_JWT_REFRESH_TOKEN_EXPIRATION_TIME',
    )
    const refreshToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('ADMIN_JWT_REFRESH_TOKEN_SECRET'),
      expiresIn: refreshTokenExpiresIn,
    })
    return { refreshToken, refreshTokenExpiresIn }
  }

  async alterPassword(
    userId: string,
    newPassword: string,
    confirmPassword: string,
  ) {
    const user = await this.dbClientService.user.findUnique({
      where: { id: userId },
    })
    validatePassword(user.username, newPassword, confirmPassword)
    if (PASSWORD_UNIQUE_CHECK_ENABLED) {
      const isNewFirstPasswordMatching = await compareHash(
        newPassword,
        user.hashedPassword,
      )
      let isAllDifferent = !isNewFirstPasswordMatching
      if (!isNullOrEmpty(user.secondHashedPassword)) {
        const isNewSecondPasswordMatching = await compareHash(
          newPassword,
          user.secondHashedPassword,
        )
        isAllDifferent = isAllDifferent && !isNewSecondPasswordMatching
      }
      if (!isNullOrEmpty(user.thirdHashedPassword)) {
        const isNewThirdPasswordMatching = await compareHash(
          newPassword,
          user.thirdHashedPassword,
        )
        isAllDifferent = isAllDifferent && !isNewThirdPasswordMatching
      }
      if (!isAllDifferent) {
        throw new ForbiddenException(
          'The password cannot be the same as the previous three times',
        )
      }
    }
    const now = this.commonService.getDate()
    const hashedPassword = getHash(newPassword)
    const updatedUser = await this.dbClientService.user.update({
      where: { id: user.id },
      data: {
        hashedPassword,
        secondHashedPassword: user.hashedPassword,
        thirdHashedPassword: user.secondHashedPassword,
        lastPasswordChangedAt: now,
        forgotCode: null,
        sendForgotCodeAt: null,
        updatedUser: {
          connect: { id: user.id },
        },
        updatedAt: now,
      },
    })
    return updatedUser
  }
}
