/**
 * Development-only script to create a test order for packing slip verification.
 * NOT FOR PRODUCTION USE.
 */

import { Pool } from 'pg';

const connectionString = process.env.NEON_DATABASE_URL;

if (!connectionString) {
  console.error('NEON_DATABASE_URL not set');
  process.exit(1);
}

async function main() {
  if (!connectionString) {
    throw new Error('NEON_DATABASE_URL not set');
  }
  
  const pool = new Pool({
    connectionString: connectionString.replace(
      /([?&]sslmode=)(prefer|require|verify-ca)\b/gi,
      '$1verify-full',
    ),
    max: 1,
  });

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Create a test product
    const product = await client.query(
      `INSERT INTO products (name, slug, description, status, price_cents, sku, requires_shipping)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (slug) DO UPDATE SET slug = products.slug
       RETURNING id`,
      ['Test Newcastle Digest Tote', 'test-nd-tote-dev', 'Test product for packing slip', 'active', 3500, 'TEST-ND-TOTE', true]
    );
    const productId = product.rows[0]?.id;

    if (!productId) {
      throw new Error('Failed to create product');
    }

    // Create inventory
    await client.query(
      `INSERT INTO inventory (product_id, variant_id, on_hand, reserved)
       VALUES ($1, NULL, 100, 0)
       ON CONFLICT (product_id, variant_id) DO UPDATE SET on_hand = 100`,
      [productId]
    );

    // Create a test order
    const order = await client.query(
      `INSERT INTO orders (
        order_number, status, customer_name, customer_email, customer_phone,
        subtotal_cents, shipping_cents, total_cents,
        ship_name, ship_line1, ship_line2, ship_city, ship_state, ship_postcode, ship_country,
        stripe_checkout_session_id
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
      RETURNING id`,
      [
        9999, // order_number
        'paid',
        'Test Customer',
        'test@example.com',
        '+61400000000',
        3500, // subtotal
        1000, // shipping
        4500, // total
        'Test Customer',
        '12 Hunter Street',
        'Unit 5',
        'Newcastle',
        'NSW',
        '2300',
        'Australia',
        'cs_test_dev_only'
      ]
    );
    const orderId = order.rows[0]?.id;

    if (!orderId) {
      throw new Error('Failed to create order');
    }

    // Create order item
    await client.query(
      `INSERT INTO order_items (
        order_id, product_id, variant_id, product_name, variant_name, sku, quantity, unit_price_cents
      ) VALUES ($1, $2, NULL, $3, $4, $5, $6, $7)`,
      [orderId, productId, 'Newcastle Digest Tote', 'Black', 'ND-TOTE-BLK', 1, 3500]
    );

    // Create payment
    await client.query(
      `INSERT INTO payments (
        order_id, stripe_payment_intent_id, stripe_checkout_session_id,
        amount_cents, currency, status
      ) VALUES ($1, $2, $3, $4, $5, $6)`,
      [orderId, 'pi_test_dev_only', 'cs_test_dev_only', 4500, 'aud', 'paid']
    );

    await client.query('COMMIT');

    console.log('✅ Test order created successfully!');
    console.log(`Order ID: ${orderId}`);
    console.log(`Test packing slip URL: http://localhost:3004/shop/admin/orders/${orderId}/packing-slip`);

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Failed to create test order:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch(console.error);
