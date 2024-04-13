import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import dayjs from 'dayjs'
import { isNullOrEmpty } from '../helpers/util.helper'

@Injectable()
export class CommonService {
  constructor(private configService: ConfigService) {}

  getDateJs() {
    const configNow = this.configService.get<string>('NOW')
    const configTimezone = this.configService.get<string>('TIMEZONE')
    if (!isNullOrEmpty(configNow)) {
      if (!isNullOrEmpty(configTimezone)) {
        return dayjs.tz(configNow, configTimezone)
      } else if (configNow) {
        return dayjs(configNow)
      }
    } else {
      if (configTimezone) {
        return dayjs.tz(new Date(), configTimezone)
      } else {
        return dayjs()
      }
    }
  }

  getDate() {
    const now = this.getDateJs().toDate()
    return now
  }

  async checkAvailable(tableClient: any, where: any, id?: string) {
    if (!isNullOrEmpty(id)) {
      where.NOT = { id }
    }
    const count = await tableClient.count({ where })
    const isAvailable = count === 0
    return isAvailable
  }
}
