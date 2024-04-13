import { ForbiddenException, Injectable } from '@nestjs/common'
import { ContextIdFactory, ModuleRef } from '@nestjs/core'
import { AuthGuard, PassportStrategy } from '@nestjs/passport'
import { AccountType } from '@prisma/client'
import { Request } from 'express'
import { Strategy } from 'passport-local'
import * as requestIp from 'request-ip'
import { AuthService } from './auth.service'

@Injectable()
export class AdminLocalAuthGuard extends AuthGuard('admin-local') {}

@Injectable()
export class AdminLocalStrategy extends PassportStrategy(
  Strategy,
  'admin-local',
) {
  constructor(private readonly moduleRef: ModuleRef) {
    super({
      passReqToCallback: true,
    })
  }

  async validate(req: Request, username: string, password: string) {
    const contextId = ContextIdFactory.getByRequest(req)
    const authService = await this.moduleRef.resolve(AuthService, contextId)
    const ip = requestIp.getClientIp(req)
    const user = await authService.validateUser(
      AccountType.Admin,
      username,
      password,
      ip,
    )
    if (!user) {
      throw new ForbiddenException('Username or password is incorrect')
    }
    const payload = {
      id: user.id,
      username: user.username,
      name: user.name,
      status: user.status,
      lastPasswordChangedAt: user.lastPasswordChangedAt,
    }
    return payload
  }
}
