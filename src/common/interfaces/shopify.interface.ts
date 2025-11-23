
/**
 * Interface for Shopify customer creation request
 */
export interface ShopifyCustomerRequest {
  customer: {
    first_name: string;
    last_name: string;
    email: string;
    phone?: string;
    tags: string;
    verified_email: boolean;
    send_email_welcome: boolean;
  };
}

/**
 * Interface for Shopify customer response
 */
export interface ShopifyCustomerResponse {
  customer: {
    id: number;
    email: string;
    first_name: string;
    last_name: string;
    phone?: string;
    tags: string;
    created_at: string;
    updated_at: string;
  };
}

/**
 * Interface for Shopify error response
 */
export interface ShopifyErrorResponse {
  errors: {
    [key: string]: string[];
  };
}

/**
 * Interface for Shopify customer search response
 */
export interface ShopifyCustomerSearchResponse {
  customers: Array<{
    id: number;
    email: string;
    first_name: string;
    last_name: string;
    tags: string;
  }>;
}
