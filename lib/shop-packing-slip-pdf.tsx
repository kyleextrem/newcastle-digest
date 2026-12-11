import React from 'react';
import { Document, Page, Text, View, Image, StyleSheet, renderToBuffer } from '@react-pdf/renderer';
import type { AdminOrderDetail } from './shop-admin-orders';
import { ensurePackingSlipFonts } from './shop-packing-slip-pdf-fonts';
import { getPackingSlipLogoSrc } from './shop-packing-slip-pdf-assets';

ensurePackingSlipFonts();

const styles = StyleSheet.create({
  page: {
    padding: '15mm',
    backgroundColor: '#ffffff',
    fontFamily: 'Helvetica',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  logo: {
    width: 48,
    height: 48,
    marginRight: 12,
  },
  headerText: {
    flexDirection: 'column',
  },
  storeName: {
    fontSize: 10,
    color: '#849bff',
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  title: {
    fontSize: 24,
    fontFamily: 'Helvetica-Bold',
    textTransform: 'uppercase',
    marginTop: 4,
  },
  orderInfo: {
    marginBottom: 20,
  },
  orderNumber: {
    fontSize: 14,
    fontFamily: 'Helvetica-Bold',
    marginBottom: 4,
  },
  orderDate: {
    fontSize: 10,
    color: '#666666',
  },
  grid: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  gridItem: {
    flex: 1,
    marginRight: 20,
  },
  sectionTitle: {
    fontSize: 10,
    textTransform: 'uppercase',
    color: '#666666',
    marginBottom: 8,
    letterSpacing: 1,
  },
  address: {
    fontSize: 11,
    lineHeight: 1.5,
  },
  table: {
    marginTop: 20,
    marginBottom: 20,
  },
  tableHeader: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#cccccc',
    paddingBottom: 8,
    marginBottom: 8,
  },
  tableHeaderCell: {
    fontSize: 10,
    textTransform: 'uppercase',
    color: '#666666',
    letterSpacing: 1,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 0.5,
    borderBottomColor: '#eeeeee',
    paddingVertical: 8,
  },
  tableCell: {
    fontSize: 11,
  },
  tableCellBold: {
    fontSize: 11,
    fontFamily: 'Helvetica-Bold',
  },
  itemCol: {
    flex: 3,
  },
  skuCol: {
    flex: 2,
  },
  qtyCol: {
    flex: 1,
  },
  footer: {
    marginTop: 20,
    fontSize: 10,
    color: '#666666',
  },
});

type PackingSlipProps = {
  order: AdminOrderDetail;
};

export function PackingSlipDocument({ order }: PackingSlipProps) {
  ensurePackingSlipFonts();

  const orderDate = new Intl.DateTimeFormat('en-AU', {
    dateStyle: 'medium',
    timeZone: 'Australia/Sydney',
  }).format(new Date(order.createdAt));

  const logoSrc = getPackingSlipLogoSrc();

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Image src={logoSrc} style={styles.logo} />
          <View style={styles.headerText}>
            <Text style={styles.storeName}>Newcastle Digest</Text>
            <Text style={styles.title}>Packing Slip</Text>
          </View>
        </View>

        <View style={styles.orderInfo}>
          <Text style={styles.orderNumber}>Order {order.orderNumber}</Text>
          <Text style={styles.orderDate}>{orderDate}</Text>
        </View>

        <View style={styles.grid}>
          <View style={styles.gridItem}>
            <Text style={styles.sectionTitle}>Ship To</Text>
            <View style={styles.address}>
              <Text>{order.shipName}</Text>
              <Text>{order.shipLine1}</Text>
              {order.shipLine2 ? <Text>{order.shipLine2}</Text> : null}
              <Text>
                {order.shipCity} {order.shipState} {order.shipPostcode}
              </Text>
              <Text>{order.shipCountry}</Text>
            </View>
          </View>
          <View style={styles.gridItem}>
            <Text style={styles.sectionTitle}>Order</Text>
            <View style={styles.address}>
              <Text>{order.customerName}</Text>
              <Text>{order.customerEmail}</Text>
            </View>
          </View>
        </View>

        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderCell, styles.itemCol]}>Item</Text>
            <Text style={[styles.tableHeaderCell, styles.skuCol]}>SKU</Text>
            <Text style={[styles.tableHeaderCell, styles.qtyCol]}>Qty</Text>
          </View>
          {order.items.map((item) => (
            <View key={item.id} style={styles.tableRow}>
              <Text style={[styles.tableCellBold, styles.itemCol]}>
                {item.productName}
                {item.variantName ? ` — ${item.variantName}` : ''}
              </Text>
              <Text style={[styles.tableCell, styles.skuCol]}>{item.sku}</Text>
              <Text style={[styles.tableCell, styles.qtyCol]}>{item.quantity}</Text>
            </View>
          ))}
        </View>

        <View style={styles.footer}>
          <Text>
            Shipping{' '}
            {order.shippingCents > 0 ? `$${(order.shippingCents / 100).toFixed(2)}` : 'free'} · Total $
            {(order.totalCents / 100).toFixed(2)}
          </Text>
        </View>
      </Page>
    </Document>
  );
}

/** Shared entry used by the API route and verification harness. */
export async function generatePackingSlipPdf(order: AdminOrderDetail): Promise<Buffer> {
  ensurePackingSlipFonts();
  return renderToBuffer(PackingSlipDocument({ order }));
}
