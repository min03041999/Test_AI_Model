import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { APP_INTERCEPTOR } from '@nestjs/core'
import { ErrorInterceptor } from '../filters/error.interceptor'
import { CommonService } from '../services/common.service'
import { DbClientService } from '../services/db-client.service'
import { SlackService } from '../services/slack.service'
import { AdminUsersModule } from './admin/admin-users/admin-users.module'
import { AdminAuthModule } from './admin/auth/auth.module'
import { AppController } from './app.controller'

@Module({
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: ErrorInterceptor,
    },
    CommonService,
    DbClientService,
    SlackService,
  ],
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    AdminAuthModule,
    AdminUsersModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
