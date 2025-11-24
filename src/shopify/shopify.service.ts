
import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance, AxiosError } from 'axios';
import {
  ShopifyCustomerRequest,
  ShopifyCustomerResponse,
  ShopifyErrorResponse,
  ShopifyCustomerSearchResponse,
} from '../common/interfaces/shopify.interface';

/**
 * Service for interacting with Shopify Admin API
 * Handles customer creation, duplicate checking, and error handling
 */
@Injectable()
export class ShopifyService {
  private readonly logger = new Logger(ShopifyService.name);
  private readonly axiosInstance: AxiosInstance | null;
  private readonly shopifyStoreUrl: string;
  private readonly apiVersion: string;
  private readonly isConfigured: boolean;

  constructor(private configService: ConfigService) {
    this.shopifyStoreUrl = this.configService.get<string>('SHOPIFY_STORE_URL') || '';
    const accessToken = this.configService.get<string>('SHOPIFY_ACCESS_TOKEN') || '';
    this.apiVersion = this.configService.get<string>('SHOPIFY_API_VERSION') || '2024-01';

    // Check if credentials are configured
    this.isConfigured = !!(this.shopifyStoreUrl && accessToken);

    if (!this.isConfigured) {
      this.logger.warn(
        '⚠️ Shopify credentials not configured. Service will not be functional until ' +
        'SHOPIFY_STORE_URL and SHOPIFY_ACCESS_TOKEN environment variables are provided.',
      );
      this.axiosInstance = null;
      return;
    }

    // Initialize axios instance with Shopify API configuration
    this.axiosInstance = axios.create({
      baseURL: `https://${this.shopifyStoreUrl}/admin/api/${this.apiVersion}`,
      headers: {
        'X-Shopify-Access-Token': accessToken,
        'Content-Type': 'application/json',
      },
      timeout: 10000, // 10 second timeout
    });

    this.logger.log(`✅ Shopify service initialized for store: ${this.shopifyStoreUrl}`);
  }

  /**
   * Throws an error if Shopify credentials are not configured
   * Should be called at the start of every method that requires Shopify API access
   */
  private ensureConfigured(): void {
    if (!this.isConfigured || !this.axiosInstance) {
      this.logger.error('Attempted to use Shopify service without credentials configured');
      throw new HttpException(
        {
          message: 'Shopify service is not configured',
          details: 'Missing SHOPIFY_STORE_URL or SHOPIFY_ACCESS_TOKEN environment variables. ' +
                  'Please configure these variables and restart the service.',
          statusCode: HttpStatus.SERVICE_UNAVAILABLE,
        },
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }
  }

  /**
   * Check if a customer already exists by email
   * @param email Customer email to search for
   * @returns Customer object if exists, null otherwise
   */
  async checkCustomerExists(email: string): Promise<ShopifyCustomerResponse['customer'] | null> {
    this.ensureConfigured();
    
    try {
      this.logger.log(`Checking if customer exists: ${email}`);

      const response = await this.axiosInstance!.get<ShopifyCustomerSearchResponse>(
        '/customers/search.json',
        {
          params: {
            query: `email:${email}`,
          },
        },
      );

      if (response.data.customers && response.data.customers.length > 0) {
        this.logger.log(`Customer found: ${email}`);
        return response.data.customers[0] as any;
      }

      this.logger.log(`Customer not found: ${email}`);
      return null;
    } catch (error) {
      this.handleShopifyError(error, 'checking customer existence');
    }
  }

  /**
   * Create a new customer in Shopify with the early_adopter_pro tag
   * @param firstName Customer first name
   * @param lastName Customer last name
   * @param email Customer email
   * @param phone Customer phone (optional)
   * @returns Created customer response
   */
  async createCustomer(
    firstName: string,
    lastName: string,
    email: string,
    phone?: string,
  ): Promise<ShopifyCustomerResponse['customer']> {
    this.ensureConfigured();
    
    try {
      this.logger.log(`Creating new customer: ${email}`);

      const customerData: ShopifyCustomerRequest = {
        customer: {
          first_name: firstName,
          last_name: lastName,
          email: email,
          phone: phone || undefined,
          tags: 'early_adopter_pro',
          verified_email: true,
          send_email_welcome: false, // Don't send welcome email automatically
        },
      };

      this.logger.debug(`Customer data: ${JSON.stringify(customerData, null, 2)}`);

      const response = await this.axiosInstance!.post<ShopifyCustomerResponse>(
        '/customers.json',
        customerData,
      );

      this.logger.log(
        `Customer created successfully: ${email} (ID: ${response.data.customer.id})`,
      );

      return response.data.customer;
    } catch (error) {
      this.handleShopifyError(error, 'creating customer');
    }
  }

  /**
   * Update an existing customer's tags to include early_adopter_pro
   * @param customerId Shopify customer ID
   * @param existingTags Existing customer tags
   * @returns Updated customer response
   */
  async updateCustomerTags(
    customerId: number,
    existingTags: string,
  ): Promise<ShopifyCustomerResponse['customer']> {
    this.ensureConfigured();
    
    try {
      this.logger.log(`Updating tags for customer ID: ${customerId}`);

      // Check if early_adopter_pro tag already exists
      const tagsArray = existingTags.split(',').map((tag) => tag.trim());
      if (tagsArray.includes('early_adopter_pro')) {
        this.logger.log(`Customer ${customerId} already has early_adopter_pro tag`);
        throw new HttpException(
          'Customer already has early_adopter_pro tag',
          HttpStatus.CONFLICT,
        );
      }

      // Add early_adopter_pro tag
      const newTags = existingTags
        ? `${existingTags}, early_adopter_pro`
        : 'early_adopter_pro';

      const response = await this.axiosInstance!.put<ShopifyCustomerResponse>(
        `/customers/${customerId}.json`,
        {
          customer: {
            id: customerId,
            tags: newTags,
          },
        },
      );

      this.logger.log(`Customer ${customerId} tags updated successfully`);
      return response.data.customer;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      this.handleShopifyError(error, 'updating customer tags');
    }
  }

  /**
   * Handle Shopify API errors with proper logging and user-friendly messages
   * @param error Error object from axios
   * @param operation Description of the operation that failed
   */
  private handleShopifyError(error: any, operation: string): never {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<ShopifyErrorResponse>;

      // Rate limiting
      if (axiosError.response?.status === 429) {
        this.logger.error(`Shopify API rate limit exceeded while ${operation}`);
        throw new HttpException(
          'Shopify API rate limit exceeded. Please try again later.',
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }

      // Validation errors
      if (axiosError.response?.status === 422) {
        const errorDetails = axiosError.response.data?.errors;
        this.logger.error(
          `Shopify validation error while ${operation}: ${JSON.stringify(errorDetails)}`,
        );
        throw new HttpException(
          {
            message: `Shopify validation error while ${operation}`,
            errors: errorDetails,
          },
          HttpStatus.UNPROCESSABLE_ENTITY,
        );
      }

      // Authentication errors
      if (axiosError.response?.status === 401 || axiosError.response?.status === 403) {
        this.logger.error(`Shopify authentication error while ${operation}`);
        throw new HttpException(
          'Shopify authentication failed. Check your access token.',
          HttpStatus.UNAUTHORIZED,
        );
      }

      // Other Shopify errors
      this.logger.error(
        `Shopify API error while ${operation}: ${axiosError.message}`,
        axiosError.stack,
      );
      throw new HttpException(
        `Shopify API error while ${operation}: ${axiosError.message}`,
        axiosError.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }

    // Non-axios errors
    this.logger.error(`Unexpected error while ${operation}: ${error.message}`, error.stack);
    throw new HttpException(
      `Unexpected error while ${operation}`,
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
  }
}
