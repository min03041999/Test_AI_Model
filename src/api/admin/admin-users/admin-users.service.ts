import { ForbiddenException, Injectable } from '@nestjs/common'
import { AccountStatus, AccountType, Prisma } from '@prisma/client'
import { getHash } from '../../../helpers/auth.helper'
import { getMetadata } from '../../../helpers/paging.helper'
import { isNullOrEmpty } from '../../../helpers/util.helper'
import {
  CreateAdminUserDto,
  ModifyAdminUserDto,
} from '../../../models/entities/user'
import { PagingQuery } from '../../../models/shared/pagination'
import { CommonService } from '../../../services/common.service'
import { DbClientService } from '../../../services/db-client.service'

@Injectable()
export class AdminUsersService {
  constructor(
    private readonly commonService: CommonService,
    private readonly dbClientService: DbClientService,
  ) {}

  async queryAdminUsers(query: PagingQuery) {
    const where: Prisma.UserWhereInput = {
      type: AccountType.Admin,
    }
    if (!isNullOrEmpty(query.keyword)) {
      where.OR = [
        { username: { contains: query.keyword } },
        { name: { contains: query.keyword } },
        { email: { contains: query.keyword } },
      ]
    }
    const count = await this.dbClientService.user.count({ where })
    const metadata = getMetadata(count, query)
    const adminUsers = await this.dbClientService.user.findMany({
      where,
      select: {
        id: true,
        username: true,
        name: true,
        email: true,
        status: true,
        createdUser: {
          select: {
            id: true,
            name: true,
          },
        },
        updatedUser: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: metadata.sort,
      skip: query.limit * (query.page - 1),
      take: query.limit,
    })
    return { data: adminUsers, metadata }
  }

  async getAdminUser(id: string) {
    return await this.dbClientService.user.findUnique({ where: { id } })
  }

  async createAdminUser(userId: string, adminUser: CreateAdminUserDto) {
    const now = this.commonService.getDate()
    await this.checkUsername(adminUser.username)
    const hashedPassword = this.getHashedPassword(
      adminUser.password,
      adminUser.confirmPassword,
    )
    return await this.dbClientService.user.create({
      data: {
        username: adminUser.username,
        hashedPassword,
        name: adminUser.name,
        email: adminUser.email,
        type: AccountType.Admin,
        status: AccountStatus.Enabled,
        createdUser: { connect: { id: userId } },
        updatedUser: { connect: { id: userId } },
        createdAt: now,
        updatedAt: now,
      },
    })
  }

  async modifyAdminUser(userId: string, adminUser: ModifyAdminUserDto) {
    const now = this.commonService.getDate()
    await this.checkUsername(adminUser.username, adminUser.id)
    const hashedPassword = this.getHashedPassword(
      adminUser.password,
      adminUser.confirmPassword,
    )
    const status = await this.getStatus(adminUser.status)
    return await this.dbClientService.user.update({
      where: { id: adminUser.id },
      data: {
        username: adminUser.username,
        hashedPassword,
        status,
        name: adminUser.name,
        email: adminUser.email,
        phoneNumber: adminUser.phoneNumber,
        updatedUser: { connect: { id: userId } },
        updatedAt: now,
      },
    })
  }

  async removeAdminUser(id: string) {
    return await this.dbClientService.user.delete({ where: { id } })
  }

  private async checkUsername(username: string, id?: string) {
    const isUsernameAvailable = await this.commonService.checkAvailable(
      this.dbClientService.user,
      { username },
      id,
    )
    if (!isUsernameAvailable) {
      throw new ForbiddenException('Username already exists')
    }
  }

  private getHashedPassword(password: string, confirmPassword: string) {
    // When password not exist, keep hashedPassword undefined
    // Prisma will not update undefined field
    let hashedPassword = undefined
    if (!isNullOrEmpty(password) && password === confirmPassword) {
      // When password and confirmPassword exist and match, set hashedPassword
      hashedPassword = getHash(password)
    }
    return hashedPassword
  }

  private getStatus(newStatus: AccountStatus) {
    // When status not exist, keep status undefined
    // Prisma will not update undefined field
    let status = undefined
    if (!isNullOrEmpty(newStatus)) {
      // When status exist, set status
      status = newStatus
    }
    return status
  }
}
