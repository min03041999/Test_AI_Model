import { Injectable } from '@nestjs/common'
import { Prisma, PrismaClient } from '@prisma/client'
import { DEV_MODE } from '../models/shared/constants'

const options: Prisma.PrismaClientOptions =
  process.env.MODE === DEV_MODE
    ? {
        log: [
          // 'query', // uncomment this line to show queries
          // 'info',
          // 'warn',
          'error',
        ],
      }
    : {}

@Injectable()
export class DbClientService extends PrismaClient {
  constructor() {
    super(options)
  }
}
