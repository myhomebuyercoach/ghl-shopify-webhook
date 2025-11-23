
import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  Logger,
  ValidationPipe,
  UsePipes,
} from '@nestjs/common';
import { WebhookService } from './webhook.service';
import { GhlWebhookDto } from '../common/dto/ghl-webhook.dto';
import { WebhookProcessingResult } from '../common/interfaces/webhook.interface';

/**
 * Controller for handling GHL webhook requests
 */
@Controller('webhook')
export class WebhookController {
  private readonly logger = new Logger(WebhookController.name);

  constructor(private readonly webhookService: WebhookService) {}

  /**
   * POST /webhook/ghl
   * Receives webhook from GoHighLevel and processes it
   * @param webhookData Validated webhook data from GHL form submission
   * @returns Processing result with customer information
   */
  @Post('ghl')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async handleGhlWebhook(@Body() webhookData: GhlWebhookDto): Promise<WebhookProcessingResult> {
    this.logger.log(`Received GHL webhook for: ${webhookData.email}`);

    // Log the full payload for debugging (only in development)
    if (process.env.NODE_ENV === 'development') {
      this.webhookService.logWebhookPayload(webhookData);
    }

    try {
      const result = await this.webhookService.processWebhook(webhookData);
      this.logger.log(`Webhook processed successfully for: ${webhookData.email}`);
      return result;
    } catch (error) {
      this.logger.error(
        `Webhook processing failed for ${webhookData.email}: ${error.message}`,
      );
      throw error;
    }
  }
}
