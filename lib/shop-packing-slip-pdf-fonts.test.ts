import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { ensurePackingSlipFonts } from './shop-packing-slip-pdf-fonts.js';
import { getPackingSlipLogoSrc } from './shop-packing-slip-pdf-assets.js';

const require = createRequire(import.meta.url);

describe('packing slip PDF font and asset availability', () => {
  it('registers Helvetica and Helvetica-Bold without throwing', () => {
    assert.doesNotThrow(() => ensurePackingSlipFonts());
  });

  it('can resolve pdfkit standard font modules used by the slip', () => {
    const helvetica = require.resolve('pdfkit/standard-fonts/Helvetica');
    const helveticaBold = require.resolve('pdfkit/standard-fonts/HelveticaBold');
    assert.ok(existsSync(helvetica), `Helvetica font missing at ${helvetica}`);
    assert.ok(existsSync(helveticaBold), `HelveticaBold font missing at ${helveticaBold}`);
  });

  it('loads the logo from public/ as an embedded data URI', () => {
    const src = getPackingSlipLogoSrc();
    assert.ok(src.startsWith('data:image/png;base64,'));
    const base64 = src.slice('data:image/png;base64,'.length);
    const bytes = Buffer.from(base64, 'base64');
    assert.ok(bytes.length > 1000, 'logo bytes should be non-trivial');
    assert.equal(bytes.slice(0, 8).toString('hex'), '89504e470d0a1a0a', 'should be a PNG');
  });

  it('keeps font files next to the pdfkit package entry (NFT tracing target)', () => {
    const pdfkitEntry = require.resolve('pdfkit');
    const fontsDir = join(dirname(pdfkitEntry), 'standard-fonts');
    assert.ok(existsSync(join(fontsDir, 'Helvetica.cjs')), 'Helvetica.cjs must exist for NFT');
    assert.ok(existsSync(join(fontsDir, 'HelveticaBold.cjs')), 'HelveticaBold.cjs must exist for NFT');
  });
});

describe('packing slip next build tracing regression', () => {
  it('next.config marks pdfkit external and traces fonts plus logo', () => {
    const configPath = join(process.cwd(), 'next.config.ts');
    const source = readFileSync(configPath, 'utf8');
    assert.match(source, /serverExternalPackages/);
    assert.match(source, /pdfkit/);
    assert.match(source, /@react-pdf\/renderer/);
    assert.match(source, /outputFileTracingIncludes/);
    assert.match(source, /standard-fonts/);
    assert.match(source, /nd-logo\.png/);
  });

  it('registers fonts via static imports (survives bundling)', () => {
    const fontsModule = join(
      dirname(fileURLToPath(import.meta.url)),
      'shop-packing-slip-pdf-fonts.ts',
    );
    const source = readFileSync(fontsModule, 'utf8');
    assert.match(source, /registerStdFonts/);
    assert.match(source, /pdfkit\/standard-fonts\/Helvetica/);
    assert.match(source, /pdfkit\/standard-fonts\/HelveticaBold/);
  });
});
