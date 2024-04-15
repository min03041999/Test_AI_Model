import { Injectable } from '@nestjs/common'
import { Prisma, PrismaClient } from '@prisma/client'
import { DEV_MODE, SHOW_PRISMA_QUERY } from '../models/shared/constants'

const options: Prisma.PrismaClientOptions =
  process.env.MODE === DEV_MODE ? { log: ['info', 'warn', 'error'] } : {}

if (SHOW_PRISMA_QUERY) {
  options.log.push('query')
}

@Injectable()
export class DbClientService extends PrismaClient {
  constructor() {
    super(options)
  }
}
