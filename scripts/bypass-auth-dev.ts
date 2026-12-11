/**
 * Development-only: Create a simple dev auth bypass for local testing.
 * This modifies the shop-admin-session temporarily to allow access without OAuth.
 * NEVER deploy this to production.
 */

import { readFileSync, writeFileSync } from 'fs';

const sessionFilePath = 'lib/shop-admin-session.ts';
const original = readFileSync(sessionFilePath, 'utf8');

// Check if already patched
if (original.includes('// DEV_AUTH_BYPASS')) {
  console.log('✅ Auth bypass already applied');
  process.exit(0);
}

// Add dev bypass
const patched = original.replace(
  'export async function getShopAdminSession(): Promise<{ email: string } | null> {',
  `export async function getShopAdminSession(): Promise<{ email: string } | null> {
  // DEV_AUTH_BYPASS - Remove before committing
  if (process.env.NODE_ENV === 'development' && process.env.DEV_BYPASS_AUTH === 'true') {
    return { email: 'dev@test.local' };
  }`
);

writeFileSync(sessionFilePath, patched);
console.log('✅ Dev auth bypass applied to lib/shop-admin-session.ts');
console.log('⚠️  Set DEV_BYPASS_AUTH=true in your environment to use it');
console.log('⚠️  Remember to remove this before committing!');
