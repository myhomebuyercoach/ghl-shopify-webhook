
/**
 * Interface for webhook processing result
 */
export interface WebhookProcessingResult {
  success: boolean;
  message: string;
  customerId?: number;
  customerEmail?: string;
  alreadyExists?: boolean;
}
