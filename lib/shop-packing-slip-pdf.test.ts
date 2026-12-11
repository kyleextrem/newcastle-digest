import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import type { AdminOrderDetail } from './shop-admin-orders.js';
import { generatePackingSlipPdf } from './shop-packing-slip-pdf.js';

mkdirSync('/opt/cursor/artifacts', { recursive: true });

describe('packing slip PDF generation', () => {
  it('generates a valid one-page PDF with embedded logo for complete order', async () => {
    const order = createTestOrder({
      orderNumber: 1001,
      customerName: 'Alex Reader',
      customerEmail: 'alex@example.com',
      shipName: 'Alex Reader',
      shipLine1: '12 Hunter Street',
      shipLine2: 'Unit 5',
      shipCity: 'Newcastle',
      shipState: 'NSW',
      shipPostcode: '2300',
      shipCountry: 'Australia',
    });

    const pdfBuffer = await generatePackingSlipPdf(order);
    assert.equal(pdfBuffer.slice(0, 4).toString(), '%PDF');
    assert.ok(pdfBuffer.length > 5000, 'PDF with embedded logo should be larger than a text-only slip');

    const latin1 = pdfBuffer.toString('latin1');
    const pages = latin1.match(/\/Type\s*\/Page[^s]/g) || [];
    const images = latin1.match(/\/Subtype\s*\/Image/g) || [];
    assert.equal(pages.length, 1, 'expected exactly one page object');
    assert.ok(images.length >= 1, 'expected at least one embedded image (logo)');

    writeFileSync('/opt/cursor/artifacts/test-packing-slip-complete.pdf', pdfBuffer);
  });

  it('handles missing optional fields', async () => {
    const order = createTestOrder({
      orderNumber: 1002,
      customerPhone: null,
      shipLine2: '',
    });

    const pdfBuffer = await generatePackingSlipPdf(order);
    assert.equal(pdfBuffer.slice(0, 4).toString(), '%PDF');
    writeFileSync('/opt/cursor/artifacts/test-packing-slip-missing-fields.pdf', pdfBuffer);
  });

  it('handles items with and without variants', async () => {
    const order = createTestOrder({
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
        {
          id: '2',
          productName: 'Newcastle Digest Cap',
          variantName: '',
          sku: 'ND-CAP',
          quantity: 1,
          unitPriceCents: 2500,
          packedQuantity: 0,
          shippedQuantity: 0,
        },
      ],
    });

    const pdfBuffer = await generatePackingSlipPdf(order);
    assert.equal(pdfBuffer.slice(0, 4).toString(), '%PDF');
    writeFileSync('/opt/cursor/artifacts/test-packing-slip-variants.pdf', pdfBuffer);
  });
});

function createTestOrder(overrides: Partial<AdminOrderDetail> = {}): AdminOrderDetail {
  return {
    id: '00000000-0000-0000-0000-000000000000',
    orderNumber: 1001,
    status: 'paid',
    customerName: 'Test Customer',
    customerEmail: 'test@example.com',
    customerPhone: '+61400000000',
    createdAt: '2026-12-11T06:00:00.000Z',
    subtotalCents: 3500,
    shippingCents: 1000,
    totalCents: 4500,
    paymentStatus: 'paid',
    paymentIntentId: 'pi_test',
    checkoutSessionId: 'cs_test',
    paymentAmountCents: 4500,
    refundedCents: 0,
    remainingRefundCents: 4500,
    fulfilmentStatus: 'unfulfilled',
    canPack: true,
    canShip: true,
    canRefund: true,
    shipName: 'Test Customer',
    shipLine1: '123 Test Street',
    shipLine2: '',
    shipCity: 'Newcastle',
    shipState: 'NSW',
    shipPostcode: '2300',
    shipCountry: 'Australia',
    items: [
      {
        id: '1',
        productName: 'Test Product',
        variantName: '',
        sku: 'TEST-SKU',
        quantity: 1,
        unitPriceCents: 3500,
        packedQuantity: 0,
        shippedQuantity: 0,
      },
    ],
    shipments: [],
    refunds: [],
    ...overrides,
  };
}
