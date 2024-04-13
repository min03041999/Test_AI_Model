import {
  CallHandler,
  ExecutionContext,
  HttpException,
  Injectable,
  NestInterceptor,
  ServiceUnavailableException,
} from '@nestjs/common'
import { Observable, catchError } from 'rxjs'
import { DEV_MODE } from '../models/shared/constants'
import { SlackService } from '../services/slack.service'

@Injectable()
export class ErrorInterceptor implements NestInterceptor {
  constructor(private slackService: SlackService) {}

  intercept(_context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      catchError(async (error) => {
        if (error instanceof HttpException) {
          throw error
        } else {
          if (process.env.MODE === DEV_MODE) {
            throw error
          }
          const stack = error.stack.toString()
          await this.slackService.postMessage(stack)
          throw new ServiceUnavailableException()
        }
      }),
    )
  }
}
