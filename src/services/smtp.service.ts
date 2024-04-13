import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import nodemailer, { Transporter } from 'nodemailer'
import { SentMessageInfo } from 'nodemailer/lib/smtp-transport'
import queryEncode from 'q-encoding'
import utf8 from 'utf8'
import { DEV_MODE } from '../models/shared/constants'
import { CommonService } from './common.service'
import { DbClientService } from './db-client.service'

function getFriendlyName(name: string) {
  return `=?UTF-8?Q?${queryEncode.encode(utf8.encode(name))}?=`
}

@Injectable()
export class SmtpService {
  transporter: Transporter<SentMessageInfo>

  constructor(
    private configService: ConfigService,
    private commonService: CommonService,
    private dbClientService: DbClientService,
  ) {
    const transport = {
      host: this.configService.get<string>('SERVICE_EMAIL_SMTP'),
      port: 587,
      requireTLS: true,
      secure: false,
      auth: {
        user: this.configService.get<string>('SERVICE_EMAIL_USER'),
        pass: this.configService.get<string>('SERVICE_EMAIL_PASS'),
      },
      tls: {
        rejectUnauthorized: false,
      },
    }
    this.transporter = nodemailer.createTransport(transport)
  }

  async send(
    address: string,
    subject: string,
    body: string,
    attachments: {
      filename: string
      content?: any
      path?: string
      cid?: string
    }[] = [],
  ) {
    if (process.env.MODE === DEV_MODE) {
      console.log(address, subject, body)
      return
    }
    const now = this.commonService.getDate()
    try {
      const result = await this.transporter.sendMail({
        from: {
          name: getFriendlyName(
            this.configService.get<string>('SERVICE_EMAIL_DISPLAY_NAME'),
          ),
          address: this.configService.get<string>('SERVICE_EMAIL_USER'),
        },
        to: address,
        subject,
        html: body,
        attachments,
      })
      console.log('email', result)
      await this.dbClientService.emailLog.create({
        data: {
          statusCode: 200,
          message: 'send email succeeded',
          address,
          subject,
          body,
          stack: null,
          timestamp: now,
        },
      })
      return result
    } catch (error) {
      console.error(error)
      const stack = error.stack.toString()
      await this.dbClientService.emailLog.create({
        data: {
          statusCode: 500,
          message: 'send email failed',
          address,
          subject,
          body,
          stack,
          timestamp: now,
        },
      })
      return null
    }
  }
}
