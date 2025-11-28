# Google OAuth Setup Guide

This guide will help you set up Google OAuth for the Kissan B2B Connect application.

## Prerequisites

- Google account
- Access to [Google Cloud Console](https://console.cloud.google.com)

## Step-by-Step Setup

### 1. Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Click on the project dropdown at the top
3. Click "New Project"
4. Enter project name: "Kissan B2B Connect"
5. Click "Create"

### 2. Enable Google+ API

1. In the Google Cloud Console, go to "APIs & Services" > "Library"
2. Search for "Google+ API"
3. Click on it and click "Enable"

### 3. Configure OAuth Consent Screen

1. Go to "APIs & Services" > "OAuth consent screen"
2. Select "External" user type
3. Click "Create"
4. Fill in the required information:
   - **App name**: Kissan B2B Connect
   - **User support email**: Your email
   - **Developer contact email**: Your email
5. Click "Save and Continue"
6. On the Scopes page, click "Add or Remove Scopes"
7. Add these scopes:
   - `.../auth/userinfo.email`
   - `.../auth/userinfo.profile`
8. Click "Save and Continue"
9. Add test users (your email addresses for testing)
10. Click "Save and Continue"

### 4. Create OAuth 2.0 Credentials

1. Go to "APIs & Services" > "Credentials"
2. Click "Create Credentials" > "OAuth client ID"
3. Select "Web application"
4. Enter name: "Kissan B2B Web Client"
5. Add Authorized JavaScript origins:
   ```
   http://localhost:3000
   ```
6. Add Authorized redirect URIs:
   ```
   http://localhost:3000/api/auth/callback/google
   ```
7. Click "Create"
8. Copy the **Client ID** and **Client Secret**

### 5. Update Environment Variables

1. Open `.env.local` file in your project root
2. Replace the placeholder values:

```bash
GOOGLE_CLIENT_ID="your-actual-client-id.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="your-actual-client-secret"
```

### 6. Production Setup

When deploying to production (Vercel):

1. In Google Cloud Console OAuth credentials, add:
   - **Authorized JavaScript origins**:
     ```
     https://your-domain.com
     https://your-domain.vercel.app
     ```
   - **Authorized redirect URIs**:
     ```
     https://your-domain.com/api/auth/callback/google
     https://your-domain.vercel.app/api/auth/callback/google
     ```

2. In Vercel dashboard, add environment variables:
   ```
   NEXTAUTH_URL=https://your-domain.com
   GOOGLE_CLIENT_ID=your-client-id
   GOOGLE_CLIENT_SECRET=your-client-secret
   ```

## Testing the Setup

1. Start your development server:
   ```bash
   pnpm dev
   ```

2. Navigate to:
   ```
   http://localhost:3000/login
   ```

3. Click "Continue with Google"
4. Sign in with your Google account
5. You should be redirected to the registration page to complete your vendor profile

## Troubleshooting

### Error: "redirect_uri_mismatch"

- Make sure the redirect URI in Google Console exactly matches:
  ```
  http://localhost:3000/api/auth/callback/google
  ```
- No trailing slash
- Correct protocol (http for localhost, https for production)

### Error: "Access blocked: This app's request is invalid"

- Make sure you've enabled the Google+ API
- Check that OAuth consent screen is configured
- Add your email as a test user if the app is not published

### Error: "Invalid client"

- Double-check your Client ID and Client Secret in `.env.local`
- Make sure there are no extra spaces or quotes

## Security Notes

- **Never commit** `.env.local` to version control
- `.env.local` is already in `.gitignore`
- Use `.env.example` as a template for team members
- Rotate credentials if accidentally exposed

## User Flow

1. User clicks "Continue with Google" on login page
2. Google authentication popup appears
3. User signs in and grants permissions
4. User is redirected back to the app
5. If first time:
   - User is redirected to `/register` to complete vendor profile
   - After profile completion, redirected to homepage
6. If returning user:
   - Redirected to homepage directly

## Features Implemented

✅ Google OAuth authentication
✅ Automatic user creation in database
✅ Session management with NextAuth.js
✅ Protected routes with middleware
✅ Vendor profile onboarding
✅ Role-based access control
✅ Profile completion tracking

## Next Steps

After setting up Google OAuth:
1. Test the complete login flow
2. Set up a database (Supabase recommended)
3. Run database migrations: `pnpm prisma db push`
4. Test vendor registration
5. Start building the product catalog

---

**Need Help?** Check the [NextAuth.js documentation](https://next-auth.js.org/providers/google) for more details.
