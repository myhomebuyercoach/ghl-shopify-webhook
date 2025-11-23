
import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { ShopifyService } from '../shopify/shopify.service';
import { GhlWebhookDto } from '../common/dto/ghl-webhook.dto';
import { WebhookProcessingResult } from '../common/interfaces/webhook.interface';

/**
 * Service for processing GHL webhook payloads
 * Orchestrates customer creation/updating in Shopify
 */
@Injectable()
export class WebhookService {
  private readonly logger = new Logger(WebhookService.name);

  constructor(private readonly shopifyService: ShopifyService) {}

  /**
   * Process incoming GHL webhook and create/update Shopify customer
   * @param webhookData Validated webhook data from GHL
   * @returns Processing result with customer information
   */
  async processWebhook(webhookData: GhlWebhookDto): Promise<WebhookProcessingResult> {
    this.logger.log(
      `Processing webhook for: ${webhookData.firstName} ${webhookData.lastName} (${webhookData.email})`,
    );

    try {
      // Check if customer already exists
      const existingCustomer = await this.shopifyService.checkCustomerExists(
        webhookData.email,
      );

      if (existingCustomer) {
        this.logger.log(`Customer already exists: ${webhookData.email} (ID: ${existingCustomer.id})`);

        // Check if customer already has the early_adopter_pro tag
        const tags = existingCustomer.tags || '';
        const tagsArray = tags.split(',').map((tag) => tag.trim());

        if (tagsArray.includes('early_adopter_pro')) {
          this.logger.log(`Customer ${webhookData.email} already has early_adopter_pro tag`);
          return {
            success: true,
            message: 'Customer already exists with early_adopter_pro tag',
            customerId: existingCustomer.id,
            customerEmail: existingCustomer.email,
            alreadyExists: true,
          };
        }

        // Update customer to add early_adopter_pro tag
        this.logger.log(`Adding early_adopter_pro tag to existing customer: ${webhookData.email}`);
        const updatedCustomer = await this.shopifyService.updateCustomerTags(
          existingCustomer.id,
          tags,
        );

        return {
          success: true,
          message: 'Existing customer updated with early_adopter_pro tag',
          customerId: updatedCustomer.id,
          customerEmail: updatedCustomer.email,
          alreadyExists: true,
        };
      }

      // Create new customer
      this.logger.log(`Creating new customer: ${webhookData.email}`);
      const newCustomer = await this.shopifyService.createCustomer(
        webhookData.firstName,
        webhookData.lastName,
        webhookData.email,
        webhookData.phone,
      );

      return {
        success: true,
        message: 'New customer created successfully with early_adopter_pro tag',
        customerId: newCustomer.id,
        customerEmail: newCustomer.email,
        alreadyExists: false,
      };
    } catch (error) {
      this.logger.error(
        `Error processing webhook for ${webhookData.email}: ${error.message}`,
        error.stack,
      );

      // Re-throw HttpExceptions from ShopifyService
      if (error instanceof HttpException) {
        throw error;
      }

      // Wrap other errors
      throw new HttpException(
        `Failed to process webhook: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Log webhook payload for debugging
   * @param payload Raw webhook payload
   */
  logWebhookPayload(payload: any): void {
    this.logger.debug(`Received webhook payload: ${JSON.stringify(payload, null, 2)}`);
  }
}
