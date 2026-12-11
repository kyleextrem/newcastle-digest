import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Load the Newcastle Digest logo as a data URI so @react-pdf embeds the
 * image bytes. A bare "/nd-logo.png" URL only works in browsers; on the
 * Vercel serverless filesystem we must read public/ ourselves, and the
 * route's outputFileTracingIncludes must keep that file in the function.
 */
export function getPackingSlipLogoSrc(): string {
  const logoPath = join(process.cwd(), 'public', 'nd-logo.png');
  const bytes = readFileSync(logoPath);
  return `data:image/png;base64,${bytes.toString('base64')}`;
}

export const PACKING_SLIP_LOGO_TRACING_GLOB = './public/nd-logo.png';
