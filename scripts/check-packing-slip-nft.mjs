#!/usr/bin/env node
/**
 * Post-`next build` regression check: the packing-slip.pdf route must either
 * keep pdfkit external (so fonts resolve from node_modules) or include
 * Helvetica*.cjs / the logo in its NFT file list.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const serverApp = join(root, '.next', 'server', 'app');

function walk(dir, acc = []) {
  if (!existsSync(dir)) {
    return acc;
  }
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, acc);
    } else if (entry.name.endsWith('.nft.json')) {
      acc.push(full);
    }
  }
  return acc;
}

const nftFiles = walk(serverApp).filter((path) => path.includes('packing-slip.pdf'));
if (nftFiles.length === 0) {
  console.error('FAIL: no packing-slip.pdf *.nft.json found under .next/server/app');
  process.exit(1);
}

let ok = false;
const reports = [];

for (const nftPath of nftFiles) {
  const nft = JSON.parse(readFileSync(nftPath, 'utf8'));
  const files = Array.isArray(nft.files) ? nft.files : [];
  const joined = files.join('\n');
  const hasHelvetica =
    joined.includes('Helvetica.cjs') ||
    joined.includes('standard-fonts/Helvetica') ||
    joined.includes('pdfkit/js/standard-fonts');
  const hasHelveticaBold =
    joined.includes('HelveticaBold.cjs') ||
    joined.includes('standard-fonts/HelveticaBold');
  const hasLogo = joined.includes('nd-logo.png');
  const hasPdfkitPackage =
    joined.includes('node_modules/pdfkit/') || joined.includes('node_modules/pdfkit');

  reports.push({
    nftPath,
    fileCount: files.length,
    hasHelvetica,
    hasHelveticaBold,
    hasLogo,
    hasPdfkitPackage,
  });

  // External pdfkit (whole package traced) OR explicit font files both pass.
  if ((hasPdfkitPackage || (hasHelvetica && hasHelveticaBold)) && hasLogo) {
    ok = true;
  }
}

console.log(JSON.stringify({ ok, reports }, null, 2));

if (!ok) {
  console.error(
    'FAIL: packing-slip.pdf NFT output missing Helvetica fonts and/or nd-logo.png',
  );
  process.exit(1);
}

console.log('PASS: packing-slip.pdf NFT includes pdfkit fonts and logo');
