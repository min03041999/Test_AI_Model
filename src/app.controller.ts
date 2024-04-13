import { Controller, Get, Req } from '@nestjs/common'
import { Request } from 'express'

@Controller()
export class AppController {
  constructor() {}

  @Get()
  hi(@Req() req: Request) {
    const protocol = req.protocol
    const hostname = req.hostname
    const url = req.url
    const baseUrl = req.baseUrl
    const originalUrl = req.originalUrl
    const path = req.path
    const result = {
      message: 'Hi, there!',
      protocol,
      hostname,
      url,
      baseUrl,
      originalUrl,
      path,
    }
    return result
  }
}
