import { Module } from '@nestjs/common'
import { CommonService } from '../../../services/common.service'
import { DbClientService } from '../../../services/db-client.service'
import { AdminUsersController } from './admin-users.controller'
import { AdminUsersService } from './admin-users.service'

@Module({
  providers: [CommonService, DbClientService, AdminUsersService],
  controllers: [AdminUsersController],
})
export class AdminUsersModule {}
