
import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';

/**
 * DTO for validating incoming GHL webhook payload
 * Maps to the form submission data from GoHighLevel
 */
export class GhlWebhookDto {
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @IsString()
  @IsNotEmpty()
  lastName: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsOptional()
  phone?: string;

  // GHL may send additional fields - allow them but don't validate
  [key: string]: any;
}
