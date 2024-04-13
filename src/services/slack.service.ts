import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { WebClient } from '@slack/web-api'

@Injectable()
export class SlackService {
  constructor(private configService: ConfigService) {
    const token = this.configService.get<string>('SLACK_TOKEN')
    this.channelId = this.configService.get<string>('SLACK_CHANNEL_ID')
    this.webClient = new WebClient(token)
  }

  webClient: WebClient
  channelId: string

  async postMessage(text: string) {
    const response = await this.webClient.chat.postMessage({
      channel: this.channelId,
      text,
    })
    return response
  }

  async joinChannel(channelId: string) {
    const response = await this.webClient.conversations.join({
      channel: channelId,
    })
    return response
  }
}
