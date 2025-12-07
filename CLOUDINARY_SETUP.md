# Cloudinary Setup Guide

This guide will help you set up Cloudinary for image uploads in your VEEGIE application.

## Why Cloudinary?

Cloudinary is used for image uploads because:
- Vercel serverless functions can't write to the file system
- Free tier includes 25 GB storage and 25 GB bandwidth
- Automatic image optimization and transformation
- CDN delivery for fast loading
- No timeout issues like file system uploads

## Setup Steps

### 1. Create a Cloudinary Account

1. Go to [Cloudinary](https://cloudinary.com/)
2. Click "Sign Up for Free"
3. Create an account (you can use Google sign-in)

### 2. Get Your Credentials

After signing in:

1. Go to your Dashboard
2. You'll see your credentials in the "Account Details" section:
   - **Cloud Name** (e.g., `dxxxxxxx`)
   - **API Key** (e.g., `123456789012345`)
   - **API Secret** (click "Reveal" to see it)

### 3. Add Credentials to Your Environment

#### For Local Development:

Add to your `.env.local` file:

```env
CLOUDINARY_CLOUD_NAME="your_cloud_name_here"
CLOUDINARY_API_KEY="your_api_key_here"
CLOUDINARY_API_SECRET="your_api_secret_here"
```

#### For Vercel Production:

1. Go to your Vercel project
2. Settings → Environment Variables
3. Add three variables:
   - `CLOUDINARY_CLOUD_NAME`
   - `CLOUDINARY_API_KEY`
   - `CLOUDINARY_API_SECRET`
4. Redeploy your application

### 4. Test the Upload

1. Log in as a supplier
2. Go to Products → Add Product
3. Click "Upload Image"
4. Select an image file
5. The image should upload to Cloudinary and show a preview

## Folder Structure

Images are organized in Cloudinary as:
- `veegie-products/` - All product images

## Free Tier Limits

- **Storage**: 25 GB
- **Bandwidth**: 25 GB/month
- **Transformations**: 25,000/month

This should be more than enough for initial usage.

## Troubleshooting

### Upload Fails with "Unauthorized"
- Make sure you're logged in
- Check that environment variables are set correctly

### Upload Times Out
- Check your internet connection
- Try a smaller image (max 5MB)
- Verify Cloudinary credentials are correct

### Images Don't Display
- Check the Cloudinary dashboard to see if images were uploaded
- Verify the URL returned by the API
- Check browser console for CORS errors

## Next.js Image Optimization

To use Cloudinary images with Next.js Image component, add to `next.config.js`:

```js
images: {
  remotePatterns: [
    {
      protocol: 'https',
      hostname: 'res.cloudinary.com',
    },
  ],
}
```

This is already configured in the project.
