import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
} from '@nestjs/common'
import { Request, Response } from 'express'
import * as requestIp from 'request-ip'
import { isNullOrEmpty } from '../helpers/util.helper'
import { DbClientService } from '../services/db-client.service'
import { SlackService } from '../services/slack.service'

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  constructor(
    private slackService: SlackService,
    private dbClientService: DbClientService,
  ) {}

  async catch(exception: HttpException, host: ArgumentsHost) {
    const now = new Date()
    const ctx = host.switchToHttp()
    const response = ctx.getResponse<Response>()
    const request = ctx.getRequest<Request>()
    const statusCode = exception.getStatus()
    const details = exception.getResponse()['details']
    const errorLogResponse = {
      statusCode,
      message: exception.message,
      details,
      createdAt: now,
    }
    const ip = requestIp.getClientIp(request)
    const errorLog = {
      ...errorLogResponse,
      path: request.url,
      ip,
      headers: this.clearSecret(request.headers),
      query: this.clearSecret(request.query),
      params: this.clearSecret(request.params),
      body: this.clearSecret(request.body),
      createdAt: new Date(),
    }
    if (statusCode >= 500) {
      const text = JSON.stringify(errorLog, null, 2)
      await this.slackService.postMessage(text)
    }
    await this.dbClientService.errorLog.create({ data: errorLog })
    console.log(exception)
    response.status(statusCode).json(errorLogResponse)
  }

  private clearSecret(payload: any) {
    if (isNullOrEmpty(payload)) {
      return null
    }
    for (const key of Object.keys(payload)) {
      if (key.toLocaleLowerCase().indexOf('password') !== -1) {
        payload[key] = null
      }
    }
    return JSON.stringify(payload)
  }
}
