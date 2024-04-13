import { Module } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { JwtModule } from '@nestjs/jwt'
import { PassportModule } from '@nestjs/passport'
import { CommonService } from '../../../services/common.service'
import { DbClientService } from '../../../services/db-client.service'
import { SmtpService } from '../../../services/smtp.service'
import { UsersService } from '../../../services/users.service'
import { AdminAuthController } from './auth.controller'
import { AuthService } from './auth.service'
import { AdminJwtAccessStrategy } from './jwt-access.strategy'
import { AdminJwtRefreshStrategy } from './jwt-refresh.strategy'
import { AdminLocalStrategy } from './local.strategy'

@Module({
  imports: [
    PassportModule,
    JwtModule.registerAsync({
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('ADMIN_JWT_ACCESS_TOKEN_SECRET'),
        signOptions: {
          expiresIn: configService.get<string>(
            'ADMIN_JWT_ACCESS_TOKEN_EXPIRATION_TIME',
          ),
        },
      }),
      inject: [ConfigService],
    }),
  ],
  providers: [
    CommonService,
    DbClientService,
    AuthService,
    UsersService,
    AdminLocalStrategy,
    AdminJwtAccessStrategy,
    AdminJwtRefreshStrategy,
    SmtpService,
  ],
  exports: [AuthService, UsersService],
  controllers: [AdminAuthController],
})
export class AdminAuthModule {}
