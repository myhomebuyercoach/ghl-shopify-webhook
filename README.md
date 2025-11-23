# GHL to Shopify Webhook Service

A production-ready NestJS microservice that automatically creates Shopify customers with early adopter discounts when forms are submitted on GoHighLevel (GHL) landing pages.

## 📋 Overview

This service acts as a webhook handler that:
- Receives form submission webhooks from GoHighLevel
- Extracts customer information (name, email, phone)
- Creates new customers in Shopify with the `early_adopter_pro` tag (35% lifetime discount)
- Handles duplicate customers gracefully
- Provides comprehensive error handling and logging

## 🎯 Purpose

Automates the process of granting early adopter discounts to customers who sign up through your GoHighLevel landing page. When someone submits the form, they're automatically added to your Shopify store with a special tag that applies a 35% lifetime discount.

## 🚀 Features

- ✅ POST `/webhook/ghl` - Receives GHL form submissions and creates Shopify customers
- ✅ GET `/health` - Health check endpoint for Railway and monitoring
- ✅ Duplicate customer detection (checks by email before creating)
- ✅ Automatic tagging with `early_adopter_pro`
- ✅ Comprehensive error handling with proper HTTP status codes
- ✅ Structured logging for debugging and monitoring
- ✅ Rate limiting protection for Shopify API
- ✅ Environment-based configuration
- ✅ TypeScript with full type safety

## 📦 Prerequisites

Before you begin, ensure you have:

- [Node.js](https://nodejs.org/) (v18 or higher)
- [npm](https://www.npmjs.com/) (comes with Node.js)
- A [Shopify](https://www.shopify.com/) store
- A [GoHighLevel](https://www.gohighlevel.com/) account
- A [Railway](https://railway.app/) account (for deployment)
- A [GitHub](https://github.com/) account (for code repository)

## 🔧 Installation

### 1. Clone or Navigate to the Project

```bash
cd /path/to/ghl-shopify-webhook/nodejs_space
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Environment Variables

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` with your actual credentials:

```env
# Application Configuration
NODE_ENV=production
PORT=3000

# Shopify Configuration
SHOPIFY_STORE_URL=your-store-name.myshopify.com
SHOPIFY_ACCESS_TOKEN=shpat_xxxxxxxxxxxxxxxxxxxxxxxxxxxxx
SHOPIFY_API_VERSION=2024-01

# Logging
LOG_LEVEL=debug
```

## 🔑 Getting Shopify API Credentials

Follow these steps to get your Shopify API credentials:

### Step 1: Create a Custom App in Shopify

1. Log in to your Shopify admin panel
2. Go to **Settings** (bottom left corner)
3. Click on **Apps and sales channels**
4. Click **Develop apps** at the top
5. If prompted, click **Allow custom app development**
6. Click **Create an app**
7. Enter app name: `GHL Webhook Integration`
8. Click **Create app**

### Step 2: Configure API Scopes

1. Click on **Configure Admin API scopes**
2. Scroll down and select these permissions:
   - ✅ `write_customers` (Create and update customers)
   - ✅ `read_customers` (Read customer data)
3. Click **Save**

### Step 3: Install the App and Get Access Token

1. Click on **API credentials** tab
2. Click **Install app** (top right)
3. Click **Install** to confirm
4. You'll see **Admin API access token** - click **Reveal token once**
5. **⚠️ IMPORTANT**: Copy this token immediately and save it securely
6. This token will be your `SHOPIFY_ACCESS_TOKEN`

### Step 4: Get Your Store URL

Your `SHOPIFY_STORE_URL` is simply your store name:
- If your store is `https://my-awesome-store.myshopify.com`
- Use: `my-awesome-store.myshopify.com`

### Example .env Configuration

```env
SHOPIFY_STORE_URL=my-awesome-store.myshopify.com
SHOPIFY_ACCESS_TOKEN=shpat_1234567890abcdefghijklmnopqrstuvwxyz
SHOPIFY_API_VERSION=2024-01
```

## 🏃 Local Development

### Start the Development Server

```bash
npm run start:dev
```

The service will start on `http://localhost:3000`

You should see:
```
🚀 Application is running on: http://localhost:3000
📍 Webhook endpoint: http://localhost:3000/webhook/ghl
💓 Health check: http://localhost:3000/health
🌍 Environment: development
```

### Test the Health Endpoint

```bash
curl http://localhost:3000/health
```

Expected response:
```json
{
  "status": "ok",
  "timestamp": "2025-11-23T12:00:00.000Z",
  "service": "ghl-shopify-webhook",
  "version": "1.0.0",
  "environment": "development",
  "uptime": 10.5
}
```

### Test the Webhook Endpoint

```bash
curl -X POST http://localhost:3000/webhook/ghl \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@example.com",
    "phone": "+1234567890"
  }'
```

Expected success response:
```json
{
  "success": true,
  "message": "New customer created successfully with early_adopter_pro tag",
  "customerId": 7890123456789,
  "customerEmail": "john.doe@example.com",
  "alreadyExists": false
}
```

## 🚂 Deploying to Railway

### Step 1: Push Code to GitHub

```bash
# Initialize git repository (if not already done)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit: GHL to Shopify webhook service"

# Create a new repository on GitHub, then:
git remote add origin https://github.com/YOUR_USERNAME/ghl-shopify-webhook.git
git branch -M main
git push -u origin main
```

### Step 2: Deploy on Railway

1. Log in to [Railway](https://railway.app/)
2. Click **New Project**
3. Select **Deploy from GitHub repo**
4. Choose your `ghl-shopify-webhook` repository
5. Railway will automatically detect the NestJS project

### Step 3: Configure Environment Variables

1. In your Railway project, click on your service
2. Go to **Variables** tab
3. Add the following environment variables:

```
NODE_ENV=production
SHOPIFY_STORE_URL=your-store-name.myshopify.com
SHOPIFY_ACCESS_TOKEN=shpat_xxxxxxxxxxxxxxxxxxxxxxxxxxxxx
SHOPIFY_API_VERSION=2024-01
LOG_LEVEL=info
```

4. Railway will automatically set the `PORT` variable

### Step 4: Deploy

1. Railway will automatically deploy your application
2. Wait for the deployment to complete (check the **Deployments** tab)
3. Once deployed, you'll get a public URL like: `https://your-app-name.railway.app`

### Step 5: Verify Deployment

Test the health endpoint:
```bash
curl https://your-app-name.railway.app/health
```

## 🔗 Configuring GoHighLevel Webhook

### Step 1: Get Your Webhook URL

After deploying to Railway, your webhook URL will be:
```
https://your-app-name.railway.app/webhook/ghl
```

### Step 2: Configure GHL Workflow

1. Log in to your GoHighLevel account
2. Navigate to **Automations** > **Workflows**
3. Open your existing workflow (or create a new one)
4. Add a **Webhook** action after the form submission trigger
5. Configure the webhook:
   - **Method**: POST
   - **URL**: `https://your-app-name.railway.app/webhook/ghl`
   - **Content Type**: `application/json`
   - **Body**: Map your form fields to the required JSON structure:

```json
{
  "firstName": "{{form.first_name}}",
  "lastName": "{{form.last_name}}",
  "email": "{{form.email}}",
  "phone": "{{form.phone}}"
}
```

6. **Authentication**: None (leave blank)
7. Save the workflow

### Step 3: Test the Integration

1. Submit a test form on your GHL landing page
2. Check the GHL workflow logs to ensure the webhook fired successfully
3. Check your Shopify admin to verify the customer was created with the `early_adopter_pro` tag
4. Check Railway logs for detailed processing information

## 📊 Monitoring and Logs

### View Railway Logs

1. Go to your Railway project
2. Click on your service
3. Go to **Deployments** tab
4. Click on the latest deployment
5. View real-time logs

### Log Levels

The service uses structured logging with different levels:
- `log` - General information
- `debug` - Detailed debugging information (only in development)
- `warn` - Warning messages
- `error` - Error messages with stack traces

### Common Log Messages

**Successful customer creation:**
```
[WebhookController] Received GHL webhook for: john.doe@example.com
[ShopifyService] Checking if customer exists: john.doe@example.com
[ShopifyService] Customer not found: john.doe@example.com
[ShopifyService] Creating new customer: john.doe@example.com
[ShopifyService] Customer created successfully: john.doe@example.com (ID: 7890123456789)
[WebhookController] Webhook processed successfully for: john.doe@example.com
```

**Duplicate customer:**
```
[WebhookController] Received GHL webhook for: jane.smith@example.com
[ShopifyService] Checking if customer exists: jane.smith@example.com
[ShopifyService] Customer found: jane.smith@example.com
[WebhookService] Customer already exists: jane.smith@example.com (ID: 1234567890123)
```

## 📝 Example GHL Webhook Payload Structure

Your GoHighLevel form should send data in this format:

```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "phone": "+1234567890"
}
```

**Required fields:**
- `firstName` - Customer's first name
- `lastName` - Customer's last name
- `email` - Customer's email address (must be valid email format)

**Optional fields:**
- `phone` - Customer's phone number

The service will accept additional fields from GHL but will ignore them.

## 🐛 Troubleshooting

### Issue: "Missing SHOPIFY_STORE_URL or SHOPIFY_ACCESS_TOKEN"

**Solution:** Ensure your environment variables are set correctly in Railway or your `.env` file.

### Issue: "Shopify authentication failed"

**Possible causes:**
1. Invalid or expired access token
2. Incorrect store URL
3. App permissions not set correctly

**Solution:** 
- Verify your access token is correct
- Ensure store URL is in format: `your-store.myshopify.com` (no https://)
- Check that your custom app has `write_customers` and `read_customers` permissions

### Issue: "Shopify validation error"

**Possible causes:**
- Invalid email format
- Missing required fields
- Phone number in wrong format

**Solution:**
- Check the error details in the logs
- Ensure all required fields are present
- Validate email format before sending

### Issue: "Shopify API rate limit exceeded"

**Solution:** 
- Wait a few minutes before retrying
- Consider implementing a queue system for high-volume use cases

### Issue: GHL webhook not firing

**Possible causes:**
1. Workflow not saved/activated
2. Incorrect webhook URL
3. Network/firewall issues

**Solution:**
- Check GHL workflow is active
- Verify webhook URL is correct
- Test with the curl command first
- Check Railway logs for incoming requests

### Issue: Customer created but no tag applied

**Solution:**
- Check Shopify customer details in admin
- Verify the `tags` field in the API response
- Check logs for any errors during customer creation

## 🏗️ Project Structure

```
nodejs_space/
├── src/
│   ├── common/
│   │   ├── dto/
│   │   │   └── ghl-webhook.dto.ts       # Validation DTO for GHL webhooks
│   │   └── interfaces/
│   │       ├── shopify.interface.ts     # Shopify API type definitions
│   │       └── webhook.interface.ts     # Webhook result interfaces
│   ├── shopify/
│   │   ├── shopify.service.ts           # Shopify API integration
│   │   └── shopify.module.ts            # Shopify module
│   ├── webhook/
│   │   ├── webhook.controller.ts        # Webhook endpoint controller
│   │   ├── webhook.service.ts           # Webhook processing logic
│   │   └── webhook.module.ts            # Webhook module
│   ├── app.controller.ts                # Root and health endpoints
│   ├── app.service.ts                   # App service
│   ├── app.module.ts                    # Main app module
│   └── main.ts                          # Application entry point
├── .env.example                         # Example environment variables
├── .gitignore                           # Git ignore rules
├── package.json                         # Dependencies and scripts
├── tsconfig.json                        # TypeScript configuration
└── README.md                            # This file
```

## 🔒 Security Notes

- **Never commit your `.env` file** to version control (it's in `.gitignore`)
- Keep your Shopify access token secure
- Rotate your access token periodically
- Use Railway's environment variables for production secrets
- Consider adding webhook signature verification for additional security

## 📚 API Documentation

### POST /webhook/ghl

Receives webhook from GoHighLevel and creates/updates Shopify customer.

**Request Body:**
```json
{
  "firstName": "string (required)",
  "lastName": "string (required)",
  "email": "string (required, valid email)",
  "phone": "string (optional)"
}
```

**Success Response (201):**
```json
{
  "success": true,
  "message": "New customer created successfully with early_adopter_pro tag",
  "customerId": 7890123456789,
  "customerEmail": "john.doe@example.com",
  "alreadyExists": false
}
```

**Error Responses:**

- `400 Bad Request` - Invalid request data
- `422 Unprocessable Entity` - Shopify validation error
- `429 Too Many Requests` - Rate limit exceeded
- `500 Internal Server Error` - Unexpected error

### GET /health

Health check endpoint for monitoring and Railway.

**Success Response (200):**
```json
{
  "status": "ok",
  "timestamp": "2025-11-23T12:00:00.000Z",
  "service": "ghl-shopify-webhook",
  "version": "1.0.0",
  "environment": "production",
  "uptime": 3600.5
}
```

## 🛠️ Available Scripts

- `npm run start:dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm run start:prod` - Start production server
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier
- `npm test` - Run tests

## 📄 License

UNLICENSED - Private use only

## 👤 Author

Built for early adopter automation on Shopify via GoHighLevel

---

**Need help?** Check the troubleshooting section above or review the Railway logs for detailed error messages.
