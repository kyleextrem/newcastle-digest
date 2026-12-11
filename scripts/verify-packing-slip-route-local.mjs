#!/usr/bin/env node
/**
 * Local-only harness: exercises generatePackingSlipPdf() — the same function
 * the API route calls after auth — and also hits the live next start route
 * for the 401 auth guard. No production auth bypass is included.
 */
import Module from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';

const loaded = Module._load.bind(Module);
Module._load = (request, parent, isMain) => {
  if (request === 'server-only') {
    return {};
  }
  return loaded(request, parent, isMain);
};

const { generatePackingSlipPdf } = await import('../lib/shop-packing-slip-pdf.tsx');

const fixtureOrder = {
  id: '7a4ba67a-b86e-4473-8d24-e49191edb1b0',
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

const pdf = await generatePackingSlipPdf(fixtureOrder);
mkdirSync('/opt/cursor/artifacts', { recursive: true });
const outPath = '/opt/cursor/artifacts/packing-slip-route-handler.pdf';
writeFileSync(outPath, pdf);

const live = await fetch(
  'http://127.0.0.1:3004/api/shop/admin/orders/7a4ba67a-b86e-4473-8d24-e49191edb1b0/packing-slip.pdf',
);

console.log(
  JSON.stringify(
    {
      generated: {
        bytes: pdf.length,
        isPdf: pdf.slice(0, 4).toString() === '%PDF',
        outPath,
        pages: (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length,
        images: (pdf.toString('latin1').match(/\/Subtype\s*\/Image/g) || []).length,
      },
      liveRoute: {
        status: live.status,
        contentType: live.headers.get('content-type'),
        body: await live.text(),
      },
    },
    null,
    2,
  ),
);

if (pdf.slice(0, 4).toString() !== '%PDF' || live.status !== 401) {
  process.exit(1);
}
