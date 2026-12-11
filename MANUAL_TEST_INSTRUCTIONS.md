# Manual Testing Instructions for Packing Slip Fix

## Overview
This document provides step-by-step instructions for manually verifying the packing slip print functionality on the preview deployment.

## Prerequisites
- Access to the shop admin (authorized email in SHOP_ADMIN_EMAILS)
- Preview URL: https://newcastle-digest-git-cursor-fix-pack-6e844a-kyleextrem-projects.vercel.app

## Manual Verification Steps

### 1. Sign In to Shop Admin
1. Visit: https://newcastle-digest-git-cursor-fix-pack-6e844a-kyleextrem-projects.vercel.app/shop/admin
2. Sign in with Google (must be an authorized admin email)

### 2. Access Orders
1. Navigate to the Orders page (should auto-redirect or click "Orders" in nav)
2. Select at least 2 different orders to test

### 3. Test Each Packing Slip

For each order:

#### A. Verify Page Loads
1. Click "Packing slip" button on the order detail page
2. Verify the page loads without errors

#### B. Check Content Display
Verify the following elements are visible:
- [ ] Newcastle Digest logo (top left)
- [ ] Store name: "Newcastle Digest"
- [ ] Heading: "Packing slip"
- [ ] Order number (e.g., "Order 1001")
- [ ] Order date in Australian format (e.g., "11 Dec 2026")
- [ ] "Ship to" section with:
  - [ ] Customer name
  - [ ] Address line 1
  - [ ] Address line 2 (if present)
  - [ ] City, State, Postcode
  - [ ] Country
- [ ] "Order" section with:
  - [ ] Customer name
  - [ ] Customer email
- [ ] Items table with columns:
  - [ ] Item (product name + variant)
  - [ ] SKU
  - [ ] Qty (quantity)
- [ ] All line items displayed correctly
- [ ] Shipping cost and total at the bottom

#### C. Test Print Functionality
1. Click the "Print" button (top right)
2. Verify browser print dialog opens
3. In print preview, check:
   - [ ] "← Order" link is NOT visible
   - [ ] "Print" button is NOT visible
   - [ ] Background is WHITE (not cream)
   - [ ] Content fits on a single page
   - [ ] No content is cut off
   - [ ] Margins look appropriate
   - [ ] Logo is visible in print preview
   - [ ] All text is readable

#### D. Generate PDF
1. In the print dialog, choose "Save as PDF"
2. Save the PDF with a descriptive name (e.g., `packing-slip-order-1001.pdf`)
3. Open the saved PDF and verify:
   - [ ] Page size is A4 or Letter
   - [ ] All content fits cleanly on one page
   - [ ] No admin UI elements (nav, buttons) are visible
   - [ ] Logo, order details, and items are all clearly visible
   - [ ] Text is sharp and readable

## Test Cases to Cover

### Test Case 1: Order with All Fields
- Order with all optional fields populated:
  - Customer phone number present
  - Address line 2 present
  - Multiple line items
  - Items with variant names

### Test Case 2: Order with Missing Optional Fields
- Order with minimal data:
  - No customer phone
  - No address line 2
  - Single line item
  - Items without variant names

## Expected Results

✅ **Pass Criteria:**
- All content elements display correctly
- Print preview shows clean layout with no admin UI
- PDF renders properly on A4 page
- Logo and order date are visible
- Missing optional fields don't break the layout
- No JavaScript errors in browser console

❌ **Fail Criteria:**
- Missing logo or order date
- Admin navigation/buttons visible in print
- Content overflows or is cut off
- Background color is not white in print
- JavaScript errors occur
- Page redirects to sign-in when authenticated

## Automated Test (Optional)

If you have the required credentials, you can run the automated test:

```bash
# 1. Sign in to shop admin in your browser
# 2. Open DevTools → Application → Cookies
# 3. Copy the "authjs.session-token" cookie value
# 4. Get order IDs from /shop/admin/orders (the UUID in the URL)

AUTH_SESSION_TOKEN="<your-token>" \
ORDER_IDS="<order-id-1>,<order-id-2>" \
npx tsx test-packing-slip.ts
```

The script will generate PDFs and screenshots in `/opt/cursor/artifacts/`.

## Reporting Results

After testing, document:
1. Number of orders tested
2. Any issues found (with screenshots)
3. Confirm all pass criteria are met
4. Save at least 2 PDF examples as proof of verification
