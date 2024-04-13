import {
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { AuthGuard, PassportStrategy } from '@nestjs/passport'
import { AccountType } from '@prisma/client'
import { Request } from 'express'
import { ExtractJwt, Strategy } from 'passport-jwt'
import { getRefreshToken } from '../../../helpers/common.helper'
import { isNullOrUndefined } from '../../../helpers/util.helper'
import { UsersService } from '../../../services/users.service'

@Injectable()
export class AdminJwtAccessAuthGuard extends AuthGuard('admin-jwt-access') {
  constructor() {
    super()
  }

  handleRequest(
    err: any,
    user: any,
    info: any,
    context: ExecutionContext,
    status?: any,
  ) {
    if (err || !user) {
      throw err || new UnauthorizedException()
    }
    return user
  }
}

@Injectable()
export class AdminJwtAccessStrategy extends PassportStrategy(
  Strategy,
  'admin-jwt-access',
) {
  constructor(
    private configService: ConfigService,
    private usersService: UsersService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: configService.get<string>('ADMIN_JWT_ACCESS_TOKEN_SECRET'),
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
    if (isNullOrUndefined(user)) {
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
