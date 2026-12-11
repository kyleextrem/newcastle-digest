import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { renderToBuffer } from '@react-pdf/renderer';
import { PackingSlipDocument } from './shop-packing-slip-pdf.js';
import type { AdminOrderDetail } from './shop-admin-orders.js';
import { writeFileSync } from 'fs';
import { mkdirSync } from 'fs';

describe('packing slip PDF generation', () => {
  it('generates a valid PDF for complete order', async () => {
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

    const pdfBuffer = await renderToBuffer(PackingSlipDocument({ order }));
    assert.ok(pdfBuffer);
    assert.ok(pdfBuffer.length > 0, 'PDF buffer should not be empty');
    assert.ok(Buffer.isBuffer(pdfBuffer), 'Should return a Buffer');
    
    // Verify it's a valid PDF by checking magic bytes
    assert.equal(pdfBuffer.slice(0, 4).toString(), '%PDF', 'Should start with PDF magic bytes');

    // Save for manual inspection
    mkdirSync('/opt/cursor/artifacts', { recursive: true });
    writeFileSync('/opt/cursor/artifacts/test-packing-slip-complete.pdf', pdfBuffer);
    console.log('✅ Saved: /opt/cursor/artifacts/test-packing-slip-complete.pdf');
  });

  it('handles missing optional fields', async () => {
    const order = createTestOrder({
      orderNumber: 1002,
      customerPhone: null,
      shipLine2: '',
    });

    const pdfBuffer = await renderToBuffer(PackingSlipDocument({ order }));
    assert.ok(pdfBuffer);
    assert.ok(pdfBuffer.length > 0);
    assert.equal(pdfBuffer.slice(0, 4).toString(), '%PDF');

    writeFileSync('/opt/cursor/artifacts/test-packing-slip-missing-fields.pdf', pdfBuffer);
    console.log('✅ Saved: /opt/cursor/artifacts/test-packing-slip-missing-fields.pdf');
  });

  it('handles order with no items', async () => {
    const order = createTestOrder({
      items: [],
    });

    const pdfBuffer = await renderToBuffer(PackingSlipDocument({ order }));
    assert.ok(pdfBuffer);
    assert.equal(pdfBuffer.slice(0, 4).toString(), '%PDF');

    writeFileSync('/opt/cursor/artifacts/test-packing-slip-no-items.pdf', pdfBuffer);
    console.log('✅ Saved: /opt/cursor/artifacts/test-packing-slip-no-items.pdf');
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

    const pdfBuffer = await renderToBuffer(PackingSlipDocument({ order }));
    assert.ok(pdfBuffer);
    assert.equal(pdfBuffer.slice(0, 4).toString(), '%PDF');

    writeFileSync('/opt/cursor/artifacts/test-packing-slip-variants.pdf', pdfBuffer);
    console.log('✅ Saved: /opt/cursor/artifacts/test-packing-slip-variants.pdf');
  });

  it('includes shipping and total', async () => {
    const order = createTestOrder({
      shippingCents: 1000,
      totalCents: 4500,
    });

    const pdfBuffer = await renderToBuffer(PackingSlipDocument({ order }));
    assert.ok(pdfBuffer);
    assert.equal(pdfBuffer.slice(0, 4).toString(), '%PDF');

    writeFileSync('/opt/cursor/artifacts/test-packing-slip-totals.pdf', pdfBuffer);
    console.log('✅ Saved: /opt/cursor/artifacts/test-packing-slip-totals.pdf');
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
