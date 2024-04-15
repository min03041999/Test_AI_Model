import {
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common'
import { Request } from 'express'
import { getUserId } from '../../../helpers/common.helper'
import { isNullOrUndefined } from '../../../helpers/util.helper'
import {
  CreateAdminUserDto,
  CreateAdminUserSchema,
  ModifyAdminUserDto,
  ModifyAdminUserSchema,
} from '../../../models/entities/user'
import { ADMIN_PATH, DEV_MODE } from '../../../models/shared/constants'
import { PagingQuery } from '../../../models/shared/pagination'
import { ZodIdPipe } from '../../../pipes/zod-id.pipe'
import { ZodPipe } from '../../../pipes/zod.pipe'
import { PagingSchema } from '../../../schema/base.schema'
import { AdminJwtAccessAuthGuard } from '../auth/jwt-access.strategy'
import { AdminUsersService } from './admin-users.service'

@Controller(`${ADMIN_PATH}/admin-users`)
@UseGuards(AdminJwtAccessAuthGuard)
export class AdminUsersController {
  constructor(private readonly adminUsersService: AdminUsersService) {}

  @Get()
  async queryAdminUsers(
    @Query(new ZodPipe(PagingSchema())) query: PagingQuery,
  ) {
    const result = await this.adminUsersService.queryAdminUsers(query)
    return result
  }

  @Get(':id')
  async getAdminUser(@Param('id', new ZodIdPipe()) id: string) {
    const data = await this.adminUsersService.getAdminUser(id)
    if (isNullOrUndefined(data)) {
      throw new NotFoundException()
    }
    return { data }
  }

  @Post()
  async createAdminUser(
    @Req() req: Request,
    @Body(new ZodPipe(CreateAdminUserSchema())) body: CreateAdminUserDto,
  ) {
    const userId = getUserId(req)
    const data = await this.adminUsersService.createAdminUser(userId, body)
    if (process.env.MODE === DEV_MODE) {
      return { data }
    }
    return { data: { id: data.id } }
  }

  @Put()
  async modifyAdminUser(
    @Req() req: Request,
    @Body(new ZodPipe(ModifyAdminUserSchema())) body: ModifyAdminUserDto,
  ) {
    const userId = getUserId(req)
    const data = await this.adminUsersService.modifyAdminUser(userId, body)
    if (isNullOrUndefined(data)) {
      throw new NotFoundException()
    }
    if (process.env.MODE === DEV_MODE) {
      return { data }
    }
    return { data: { id: data.id } }
  }

  @Delete(':id')
  async removeAdminUser(@Param('id', new ZodIdPipe()) id: string) {
    const data = await this.adminUsersService.removeAdminUser(id)
    if (isNullOrUndefined(data)) {
      throw new NotFoundException()
    }
    if (process.env.MODE === DEV_MODE) {
      return { data }
    }
    return { data: { id: data.id } }
  }
}
