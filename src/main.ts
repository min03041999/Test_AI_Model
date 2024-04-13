import { LogLevel } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { NestFactory } from '@nestjs/core'
import bodyParser from 'body-parser'
import cookieParser from 'cookie-parser'
import dayjs from 'dayjs'
import timezone from 'dayjs/plugin/timezone'
import utc from 'dayjs/plugin/utc'
import helmet from 'helmet'
import { AppModule } from './api/app.module'
import { HttpExceptionFilter } from './filters/http-exception.filter'
import { DEV_MODE } from './models/shared/constants'
import { DbClientService } from './services/db-client.service'
import { SlackService } from './services/slack.service'

function getOptions() {
  let loggerOptions: LogLevel[] = ['error', 'warn']
  if (process.env.MODE === DEV_MODE) {
    loggerOptions = ['log', 'error', 'warn', 'debug', 'verbose']
  }
  const options = {
    logger: loggerOptions,
  }
  return options
}

async function bootstrap() {
  dayjs.extend(utc)
  dayjs.extend(timezone)
  const options = getOptions()
  const app = await NestFactory.create(AppModule, options)
  app.use(bodyParser.json({ limit: '50mb' }))
  app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }))
  const dbClientService = app.get<DbClientService>(DbClientService)
  const slackService = app.get<SlackService>(SlackService)
  app.useGlobalFilters(new HttpExceptionFilter(slackService, dbClientService))
  const configService = app.get<ConfigService>(ConfigService)
  const COOKIE_SECRET = configService.get<string>('COOKIE_SECRET')
  app.use(cookieParser(COOKIE_SECRET))
  app.use(helmet())
  await app.listen(3001)
}
bootstrap()
