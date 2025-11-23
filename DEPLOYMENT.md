
# 🚀 Quick Deployment Guide

## Prerequisites Checklist

Before deploying, ensure you have:

- [x] Shopify store with admin access
- [x] Shopify custom app created with API credentials
- [x] GoHighLevel account with form/workflow set up
- [x] Railway account (free tier works fine)
- [x] GitHub account

## 🎯 Quick Start (5 Minutes)

### 1. Get Shopify Credentials (2 minutes)

1. Go to your Shopify Admin → **Settings** → **Apps and sales channels**
2. Click **Develop apps** → **Create an app**
3. Name it: `GHL Webhook Integration`
4. Click **Configure Admin API scopes**
5. Enable: `write_customers` and `read_customers`
6. Click **Install app**
7. Copy the **Admin API access token** (starts with `shpat_`)
8. Your store URL is: `your-store.myshopify.com`

### 2. Deploy to Railway (2 minutes)

1. **Push to GitHub:**
   ```bash
   cd /home/ubuntu/ghl-shopify-webhook/nodejs_space
   git remote add origin https://github.com/YOUR_USERNAME/ghl-shopify-webhook.git
   git push -u origin main
   ```

2. **Deploy on Railway:**
   - Go to [railway.app](https://railway.app)
   - Click **New Project** → **Deploy from GitHub repo**
   - Select your `ghl-shopify-webhook` repository
   - Railway auto-detects and deploys

3. **Add Environment Variables:**
   - Click your service → **Variables** tab
   - Add these variables:
     ```
     NODE_ENV=production
     SHOPIFY_STORE_URL=your-store.myshopify.com
     SHOPIFY_ACCESS_TOKEN=shpat_xxxxxxxxxxxxx
     SHOPIFY_API_VERSION=2024-01
     LOG_LEVEL=info
     ```
   - Railway provides `PORT` automatically

4. **Get Your Webhook URL:**
   - Go to **Settings** tab → **Networking** section
   - Your public URL: `https://your-app.railway.app`
   - Webhook endpoint: `https://your-app.railway.app/webhook/ghl`

### 3. Configure GoHighLevel (1 minute)

1. Open your GHL Workflow
2. Add **Webhook** action after form submission
3. Configure:
   - **Method:** POST
   - **URL:** `https://your-app.railway.app/webhook/ghl`
   - **Content-Type:** `application/json`
   - **Body:**
     ```json
     {
       "firstName": "{{form.first_name}}",
       "lastName": "{{form.last_name}}",
       "email": "{{form.email}}",
       "phone": "{{form.phone}}"
     }
     ```
   - **Authentication:** None
4. Save workflow

### 4. Test It! (30 seconds)

Test with curl:
```bash
curl -X POST https://your-app.railway.app/webhook/ghl \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Test",
    "lastName": "User",
    "email": "test@example.com",
    "phone": "+1234567890"
  }'
```

Expected response:
```json
{
  "success": true,
  "message": "New customer created successfully with early_adopter_pro tag",
  "customerId": 7890123456789,
  "customerEmail": "test@example.com"
}
```

Check Shopify Admin → Customers to verify!

## 🎉 You're Done!

Your automation is live! Every form submission on GHL will now:
1. ✅ Create a Shopify customer
2. ✅ Apply the `early_adopter_pro` tag
3. ✅ Grant 35% lifetime discount

## 📊 Monitoring

- **Railway Logs:** Project → Deployments → Latest deployment
- **Health Check:** `https://your-app.railway.app/health`
- **Shopify Customers:** Admin → Customers (filter by tag: `early_adopter_pro`)

## 🐛 Quick Troubleshooting

| Issue | Solution |
|-------|----------|
| "Unauthorized" error | Check Shopify access token is correct |
| Webhook not firing | Verify webhook URL in GHL is correct |
| Customer not created | Check Railway logs for error details |
| No tag applied | Verify Shopify app has `write_customers` permission |

## 📞 Need Help?

1. Check Railway logs for error details
2. Review the full [README.md](./README.md)
3. Test locally first with `npm run start:dev`
4. Use the curl command above to test directly

---

**Estimated Total Setup Time:** 5 minutes  
**Cost:** $0 (Railway free tier + existing accounts)  
**Maintenance:** None required (fully automated)
