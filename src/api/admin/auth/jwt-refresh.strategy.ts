import { Injectable, UnauthorizedException } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { AuthGuard, PassportStrategy } from '@nestjs/passport'
import { AccountType } from '@prisma/client'
import { Request } from 'express'
import { ExtractJwt, Strategy } from 'passport-jwt'
import { getRefreshToken } from '../../../helpers/common.helper'
import { UsersService } from '../../../services/users.service'

@Injectable()
export class AdminJwtRefreshAuthGuard extends AuthGuard('admin-jwt-refresh') {}

@Injectable()
export class AdminJwtRefreshStrategy extends PassportStrategy(
  Strategy,
  'admin-jwt-refresh',
) {
  constructor(
    private configService: ConfigService,
    private usersService: UsersService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: Request) => {
          const refreshCookieName = this.configService.get<string>(
            'ADMIN_REFRESH_COOKIE_NAME',
          )
          const refreshToken = getRefreshToken(req, refreshCookieName)
          return refreshToken
        },
      ]),
      secretOrKey: configService.get<string>('ADMIN_JWT_REFRESH_TOKEN_SECRET'),
      ignoreExpiration: false,
      passReqToCallback: true,
    })
  }

  async validate(req: Request, data: { id: string }) {
    const refreshCookieName = this.configService.get<string>(
      'ADMIN_REFRESH_COOKIE_NAME',
    )
    const refreshToken = getRefreshToken(req, refreshCookieName)
    if (!refreshToken) {
      throw new UnauthorizedException()
    }
    const user = await this.usersService.getUserIfRefreshTokenMatches(
      AccountType.Admin,
      refreshToken,
      data.id,
    )
    if (!user) {
      throw new UnauthorizedException()
    }
    const payload = {
      id: user.id,
      username: user.username,
      name: user.name,
      status: user.status,
    }
    return payload
  }
}
