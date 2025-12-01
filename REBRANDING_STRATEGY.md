# Rebranding Strategy: KissanConnectB2B → VEEGIE

## Executive Summary
This document outlines the complete strategy for rebranding from "Kissan B2B Connect" to "VEEGIE" across all application touchpoints, configurations, and external services.

---

## 1. Brand Identity Changes

### Previous Brand
- **Name**: Kissan B2B Connect / KissanConnectB2B
- **Tagline**: Agricultural B2B Marketplace
- **Domain**: kissanconnectb2b.vercel.app

### New Brand
- **Name**: VEEGIE
- **Display Variations**:
  - Primary: VEEGIE (all caps)
  - Secondary: Veegie (title case for body text)
- **Tagline**: Fresh Produce, Direct to Business
- **Target Domain**: veegie.vercel.app (or custom domain)

---

## 2. Impact Assessment

### 2.1 Frontend Impact (High Priority)
- [ ] Application title and metadata
- [ ] Page titles (browser tabs)
- [ ] Logo and branding assets
- [ ] Navigation headers
- [ ] Footer branding
- [ ] Login/Register pages
- [ ] Email templates
- [ ] Invoice headers
- [ ] Notifications
- [ ] Error pages
- [ ] Loading screens
- [ ] PWA manifest

### 2.2 Backend Impact (Medium Priority)
- [ ] Database schema (optional - URLs, references)
- [ ] API response messages
- [ ] Email notification content
- [ ] SMS notification content
- [ ] Order numbers prefix (KBC → VGE)
- [ ] Invoice generation
- [ ] Activity logs

### 2.3 Configuration Files (High Priority)
- [ ] package.json - project name
- [ ] README.md - documentation
- [ ] Environment variables
- [ ] Vercel project settings
- [ ] PWA manifest.json
- [ ] robots.txt
- [ ] sitemap.xml

### 2.4 External Services (Critical Priority)
- [ ] **Google OAuth** - Update authorized domains
- [ ] **Vercel** - Project name and domain
- [ ] **Supabase** - Project references
- [ ] **Twilio** - Sender name/ID
- [ ] **Email Service** - Sender name
- [ ] **Analytics** - Property name (if applicable)
- [ ] **Social Media** - OG tags, meta descriptions

### 2.5 Documentation (Low Priority)
- [ ] README files
- [ ] Setup guides (GOOGLE_OAUTH_SETUP.md, SUPABASE_SETUP.md)
- [ ] API documentation
- [ ] User guides
- [ ] Developer documentation

---

## 3. Implementation Strategy

### Phase 1: Planning & Asset Preparation (Pre-Implementation)
**Duration**: Preparation phase
**Status**: Current Phase

#### Tasks:
1. **Logo & Brand Assets**
   - [ ] Design new VEEGIE logo (SVG format)
   - [ ] Create favicon (multiple sizes: 16x16, 32x32, 180x180)
   - [ ] Design app icons for PWA (192x192, 512x512)
   - [ ] Prepare social media preview images (OG image: 1200x630)
   - [ ] Update color scheme if needed

2. **Domain Strategy**
   - [ ] Decide on final domain (veegie.com, veegie.app, etc.)
   - [ ] Purchase domain if needed
   - [ ] Plan DNS configuration

3. **Communication Plan**
   - [ ] Draft user communication email
   - [ ] Plan notification timing
   - [ ] Prepare FAQ for users

### Phase 2: Core Application Changes (Implementation)
**Duration**: 2-3 hours
**Priority**: Critical

#### 2.1 Metadata & SEO (30 mins)
```
Files to update:
- app/layout.tsx - Site metadata
- app/manifest.json - PWA configuration
- public/robots.txt
- public/sitemap.xml
- README.md
```

#### 2.2 Brand Identity in UI (45 mins)
```
Components to update:
- Navigation header
- Footer
- Login page
- Registration page
- Landing pages
- Error pages (404, 500)
- Loading states
```

#### 2.3 User-Facing Text (30 mins)
```
Areas to update:
- Page titles across all routes
- Email templates
- Notification messages
- Invoice headers
- Order confirmation messages
- Welcome messages
```

#### 2.4 Assets & Images (15 mins)
```
Files to replace:
- public/logo.svg
- public/logo-dark.svg (if exists)
- public/favicon.ico
- public/icons/* (PWA icons)
- public/og-image.png (social preview)
```

### Phase 3: Configuration Updates (Critical)
**Duration**: 1-2 hours
**Priority**: Critical

#### 3.1 Package Configuration
```
Files:
- package.json
  {
    "name": "veegie",
    "description": "VEEGIE - Fresh Produce, Direct to Business"
  }
- package-lock.json / pnpm-lock.yaml (auto-generated)
```

#### 3.2 Environment & Build
```
Files:
- .env.example (update comments/descriptions)
- vercel.json (if exists)
- next.config.js (update comments)
```

#### 3.3 Order Number Prefix
```
Change: KBC25XXXXX → VGE25XXXXX
File: app/api/orders/route.ts
Line: ~80
```

### Phase 4: External Service Reconfiguration (Critical)
**Duration**: 1-2 hours
**Priority**: Critical - Must be coordinated

#### 4.1 Google OAuth Console
**Location**: https://console.cloud.google.com/apis/credentials

1. Update OAuth 2.0 Client:
   - **Authorized JavaScript origins**: Add new domain
   - **Authorized redirect URIs**: Update with new domain
   - Keep old domain temporarily for migration

2. Update Consent Screen:
   - Application name: "VEEGIE"
   - Application logo: Upload new logo
   - Home page URL: Update to new domain

#### 4.2 Vercel Configuration
**Location**: https://vercel.com/dashboard

1. Project Settings:
   - Rename project: kissanconnectb2b → veegie
   - Update domains: Add new domain, keep old as redirect

2. Environment Variables:
   - Review all URLs in environment variables
   - Update NEXTAUTH_URL if needed
   - Update any hardcoded URLs

#### 4.3 Supabase Database
**Location**: https://supabase.com/dashboard

1. Project Settings:
   - Update project name (optional - won't affect functionality)
   - Review API endpoints
   - Update connection strings if domain-based

#### 4.4 Twilio SMS Service
**Location**: https://console.twilio.com

1. Update Messaging Service:
   - Sender name/ID: "VEEGIE"
   - Notification templates

#### 4.5 Email Service Configuration
1. Update sender name: "VEEGIE Support"
2. Update email templates with new branding
3. Update "From" display name

### Phase 5: Content & Communication
**Duration**: 1 hour
**Priority**: Medium

#### 5.1 Email Templates
```
Files to update:
- All notification email templates
- Welcome emails
- Order confirmations
- Password reset emails
- Invoice emails
```

#### 5.2 In-App Notifications
```
Files:
- lib/notification-service.ts
- Update all notification message templates
```

#### 5.3 SMS Templates
```
Update Twilio message templates with new brand name
```

### Phase 6: Testing & Validation
**Duration**: 2 hours
**Priority**: Critical

#### 6.1 Functional Testing
- [ ] OAuth login flow works with new configuration
- [ ] All pages display correct branding
- [ ] Metadata shows correct title in browser tabs
- [ ] PWA installs with correct name and icons
- [ ] Emails sent have correct branding
- [ ] SMS notifications show correct sender
- [ ] Invoices generate with new branding
- [ ] Order numbers use new prefix

#### 6.2 Visual Testing
- [ ] Logo displays correctly across all screen sizes
- [ ] Favicon appears in all browsers
- [ ] OG images appear correctly in social shares
- [ ] App icons appear correctly when installed as PWA

#### 6.3 SEO Validation
- [ ] Page titles are SEO-friendly
- [ ] Meta descriptions updated
- [ ] Sitemap.xml reflects new branding
- [ ] robots.txt configured correctly

---

## 4. Migration Checklist

### Pre-Launch
- [ ] All brand assets prepared and approved
- [ ] Domain purchased and DNS configured
- [ ] Backup current production database
- [ ] Create rollback plan
- [ ] Test OAuth with new domain in development
- [ ] Draft user communication email

### Launch Day
- [ ] Deploy rebranded application to Vercel
- [ ] Update Google OAuth configuration
- [ ] Update Vercel domain settings
- [ ] Configure domain redirects (old → new)
- [ ] Send user communication email
- [ ] Monitor error logs closely
- [ ] Test critical user flows

### Post-Launch (Week 1)
- [ ] Monitor user feedback
- [ ] Check analytics for issues
- [ ] Verify all email deliverability
- [ ] Ensure SMS delivery with new sender
- [ ] Update social media profiles
- [ ] Update any external listings

### Post-Launch (Week 2-4)
- [ ] Gradually deprecate old domain redirects
- [ ] Update any remaining documentation
- [ ] Collect user feedback on rebrand
- [ ] Make adjustments based on feedback

---

## 5. Risk Assessment & Mitigation

### High Risk Items

#### Risk 1: OAuth Authentication Failure
**Impact**: Users cannot login
**Mitigation**:
- Keep both old and new domains in OAuth config during transition
- Test thoroughly in staging environment
- Have rollback plan ready

#### Risk 2: Email Deliverability Issues
**Impact**: Users don't receive notifications
**Mitigation**:
- Test email templates before launch
- Monitor bounce rates closely
- Keep email infrastructure unchanged (only content changes)

#### Risk 3: Domain DNS Propagation Delays
**Impact**: Users cannot access application
**Mitigation**:
- Configure DNS 24-48 hours before launch
- Use both old and new domains during transition
- Set up proper redirects

#### Risk 4: Brand Confusion
**Impact**: Users confused by sudden change
**Mitigation**:
- Clear communication email sent in advance
- Add banner explaining rebrand for first week
- Update all social media simultaneously

### Medium Risk Items

#### Risk 5: Search Engine Indexing
**Impact**: Temporary SEO impact
**Mitigation**:
- Implement proper 301 redirects
- Submit new sitemap to search engines
- Update any paid search campaigns

#### Risk 6: Broken External Links
**Impact**: Links from external sites may break
**Mitigation**:
- Maintain old domain with redirects indefinitely
- Contact major partners to update links
- Monitor referral traffic

---

## 6. File Changes Summary

### Critical Files (Must Update)
1. `package.json` - Project name
2. `app/layout.tsx` - Site metadata
3. `app/manifest.json` - PWA configuration
4. `README.md` - Documentation
5. `app/api/orders/route.ts` - Order number prefix
6. All email templates
7. Public assets (logo, favicon, icons)

### Important Files (Should Update)
1. Component headers/footers
2. Login/register pages
3. Error pages
4. Invoice generation templates
5. Notification templates
6. Setup documentation files

### Optional Files (Nice to Update)
1. Code comments
2. Git commit messages (future)
3. Internal documentation
4. Development notes

---

## 7. External Service Configuration Details

### Google OAuth Configuration
**Console**: https://console.cloud.google.com/apis/credentials

**Current Configuration**:
```
Authorized JavaScript origins:
- http://localhost:3000
- https://kissanconnectb2b.vercel.app

Authorized redirect URIs:
- http://localhost:3000/api/auth/callback/google
- https://kissanconnectb2b.vercel.app/api/auth/callback/google
```

**New Configuration** (add, don't replace):
```
Authorized JavaScript origins:
- http://localhost:3000
- https://kissanconnectb2b.vercel.app (keep temporarily)
- https://veegie.vercel.app (add new)
- https://www.veegie.com (if custom domain)

Authorized redirect URIs:
- http://localhost:3000/api/auth/callback/google
- https://kissanconnectb2b.vercel.app/api/auth/callback/google (keep temporarily)
- https://veegie.vercel.app/api/auth/callback/google (add new)
- https://www.veegie.com/api/auth/callback/google (if custom domain)
```

### Vercel Domain Configuration
1. Add new domain: veegie.vercel.app or custom domain
2. Keep old domain with 301 redirect
3. Update environment variable NEXTAUTH_URL
4. Update Git repository name (optional)

---

## 8. Timeline Estimate

### Total Time: 8-10 hours

**Breakdown**:
- Asset preparation: 2-3 hours (design team)
- Code changes: 2-3 hours (development)
- Configuration updates: 1-2 hours (devops)
- Testing: 2 hours (QA)
- Deployment & monitoring: 1 hour

### Recommended Schedule
- **Day 1 (Morning)**: Asset preparation and planning
- **Day 1 (Afternoon)**: Code implementation
- **Day 2 (Morning)**: Configuration and testing
- **Day 2 (Afternoon)**: Deployment and monitoring

---

## 9. Success Metrics

### Technical Metrics
- [ ] Zero authentication errors post-launch
- [ ] 100% page load success rate
- [ ] All emails delivered successfully
- [ ] Zero broken links or 404 errors
- [ ] PWA installs correctly on all platforms

### User Experience Metrics
- [ ] No increase in support tickets
- [ ] Positive user feedback on rebrand
- [ ] No drop in active user count
- [ ] Smooth transition with minimal confusion

### Business Metrics
- [ ] No interruption to order processing
- [ ] Maintained or improved conversion rates
- [ ] Successfully communicate brand change to 100% of active users

---

## 10. Rollback Plan

### If Critical Issues Occur

**Immediate Actions** (< 5 minutes):
1. Revert Vercel deployment to previous version
2. Restore old domain as primary
3. Communicate issue to users via status page

**Full Rollback** (< 30 minutes):
1. Revert all code changes via Git
2. Restore OAuth configuration to previous state
3. Clear CDN caches
4. Verify all services operational
5. Send communication email to users

---

## 11. Post-Implementation Checklist

### Week 1
- [ ] Monitor error rates daily
- [ ] Check email deliverability
- [ ] Verify OAuth login success rate
- [ ] Review user feedback
- [ ] Update social media profiles
- [ ] Update email signatures

### Month 1
- [ ] Review analytics for any anomalies
- [ ] Collect user satisfaction feedback
- [ ] Update any missed documentation
- [ ] Plan deprecation of old domain redirects

### Month 3
- [ ] Evaluate rebrand success
- [ ] Consider deprecating old domain redirects
- [ ] Update any remaining external references
- [ ] Finalize all documentation updates

---

## 12. Communication Template

### Email to Users
**Subject**: Introducing VEEGIE - Your Trusted Fresh Produce Platform

**Body**:
```
Dear Valued Customer,

We're excited to announce that Kissan B2B Connect is now VEEGIE!

What's Changed:
✓ Fresh new name: VEEGIE
✓ Same great service you trust
✓ Same team, same quality
✓ New website: veegie.com (or new domain)

What Stays the Same:
✓ Your account and login credentials
✓ Your order history
✓ Your saved favorites
✓ Our commitment to fresh, quality produce

Action Required:
- Update your bookmarks to our new domain
- Look for emails from VEEGIE (not Kissan B2B Connect)
- Our mobile app will update automatically

We're still the same team committed to connecting you with the freshest produce directly from suppliers. This rebrand reflects our growth and dedication to serving you better.

Thank you for being part of our journey!

Best regards,
The VEEGIE Team
```

---

## READY TO IMPLEMENT?

This document provides the complete strategy. Upon your approval, I will:

1. **Create all necessary brand assets** (if provided)
2. **Implement code changes** systematically
3. **Update configurations** step by step
4. **Test thoroughly** before deployment
5. **Deploy and monitor** the transition

**Estimated Total Time**: 8-10 hours for complete implementation

**Recommended Approach**:
- Implement in development environment first
- Test thoroughly
- Deploy to production during low-traffic period
- Monitor closely for first 24-48 hours

Shall I proceed with Phase 2: Implementation?
