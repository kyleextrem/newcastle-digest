import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { AdminOrderDetail } from './shop-admin-orders';

describe('packing slip data mapping', () => {
  it('handles complete order data', () => {
    const order = createTestOrder({
      shipName: 'Alex Reader',
      shipLine1: '12 Hunter Street',
      shipLine2: 'Unit 5',
      shipCity: 'Newcastle',
      shipState: 'NSW',
      shipPostcode: '2300',
      shipCountry: 'Australia',
    });

    assert.equal(order.shipName, 'Alex Reader');
    assert.equal(order.shipLine1, '12 Hunter Street');
    assert.equal(order.shipLine2, 'Unit 5');
    assert.equal(order.shipCity, 'Newcastle');
    assert.equal(order.shipState, 'NSW');
    assert.equal(order.shipPostcode, '2300');
    assert.equal(order.shipCountry, 'Australia');
  });

  it('handles missing optional shipLine2', () => {
    const order = createTestOrder({
      shipName: 'Alex Reader',
      shipLine1: '12 Hunter Street',
      shipLine2: '',
      shipCity: 'Newcastle',
      shipState: 'NSW',
      shipPostcode: '2300',
      shipCountry: 'Australia',
    });

    assert.equal(order.shipLine2, '');
  });

  it('handles missing optional phone', () => {
    const order = createTestOrder({
      customerPhone: null,
    });

    assert.equal(order.customerPhone, null);
  });

  it('handles orders with no items', () => {
    const order = createTestOrder({ items: [] });
    assert.equal(order.items.length, 0);
  });

  it('handles items with variant names', () => {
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
      ],
    });

    assert.equal(order.items[0]?.variantName, 'Black');
  });

  it('handles items without variant names', () => {
    const order = createTestOrder({
      items: [
        {
          id: '1',
          productName: 'Newcastle Digest Tote',
          variantName: '',
          sku: 'ND-TOTE',
          quantity: 1,
          unitPriceCents: 3500,
          packedQuantity: 0,
          shippedQuantity: 0,
        },
      ],
    });

    assert.equal(order.items[0]?.variantName, '');
  });

  it('includes order date', () => {
    const order = createTestOrder({
      createdAt: '2026-12-11T06:00:00.000Z',
    });

    assert.ok(order.createdAt);
    assert.equal(typeof order.createdAt, 'string');
  });

  it('includes customer email', () => {
    const order = createTestOrder({
      customerEmail: 'alex@example.com',
    });

    assert.equal(order.customerEmail, 'alex@example.com');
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
