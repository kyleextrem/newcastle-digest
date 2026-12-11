#!/usr/bin/env node
/**
 * Production-build verification harness (does not ship to production).
 * Calls the same generatePackingSlipPdf() the API route uses, after fonts
 * are registered, and writes the PDF to /opt/cursor/artifacts.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);

// Ensure fonts module side-effect runs through the same resolver as production.
await import(pathToFileURL(`${process.cwd()}/lib/shop-packing-slip-pdf-fonts.ts`).href).catch(
  async () => {
    // When executed via tsx after build, prefer the source TS module.
    await import('../lib/shop-packing-slip-pdf-fonts.ts');
  },
);

const { generatePackingSlipPdf } = await import('../lib/shop-packing-slip-pdf.tsx');

const order = {
  id: '00000000-0000-4000-8000-000000000001',
  orderNumber: 4242,
  status: 'paid',
  customerName: 'Alex Reader',
  customerEmail: 'alex@example.com',
  customerPhone: null,
  createdAt: '2026-12-11T06:00:00.000Z',
  subtotalCents: 7000,
  shippingCents: 1000,
  totalCents: 8000,
  paymentStatus: 'paid',
  paymentIntentId: 'pi_test',
  checkoutSessionId: 'cs_test',
  paymentAmountCents: 8000,
  refundedCents: 0,
  remainingRefundCents: 8000,
  fulfilmentStatus: 'unfulfilled',
  canPack: true,
  canShip: true,
  canRefund: true,
  shipName: 'Alex Reader',
  shipLine1: '12 Hunter Street',
  shipLine2: '',
  shipCity: 'Newcastle',
  shipState: 'NSW',
  shipPostcode: '2300',
  shipCountry: 'Australia',
  items: [
    {
      id: '1',
      productName: 'Newcastle Digest Tote',
      variantName: 'Black',
      sku: 'ND-TOTE-BLK',
      quantity: 2,
      unitPriceCents: 3500,
      packedQuantity: 0,
      shippedQuantity: 0,
    },
  ],
  shipments: [],
  refunds: [],
};

const pdf = await generatePackingSlipPdf(order);
if (!Buffer.isBuffer(pdf) || pdf.slice(0, 4).toString() !== '%PDF') {
  console.error('FAIL: generatePackingSlipPdf did not return a PDF');
  process.exit(1);
}

mkdirSync('/opt/cursor/artifacts', { recursive: true });
const outPath = '/opt/cursor/artifacts/packing-slip-prod-verify.pdf';
writeFileSync(outPath, pdf);

const pageMatches = pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || [];
const imageMatches = pdf.toString('latin1').match(/\/Subtype\s*\/Image/g) || [];

console.log(
  JSON.stringify(
    {
      ok: true,
      outPath,
      bytes: pdf.length,
      pageObjectCount: pageMatches.length,
      embeddedImageCount: imageMatches.length,
      pdfkitResolved: require.resolve('pdfkit'),
      helveticaResolved: require.resolve('pdfkit/standard-fonts/Helvetica'),
    },
    null,
    2,
  ),
);
