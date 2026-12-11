import { NextRequest, NextResponse } from 'next/server';
import { renderToBuffer } from '@react-pdf/renderer';
import { getAdminOrder } from '@/lib/shop-admin-orders';
import { getShopAdminSession } from '@/lib/shop-admin-session';
import { PackingSlipDocument } from '@/lib/shop-packing-slip-pdf';

export const dynamic = 'force-dynamic';

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(request: NextRequest, context: RouteContext) {
  // Require admin authentication
  const session = await getShopAdminSession();
  if (!session) {
    return new NextResponse('Unauthorized', { status: 401 });
  }

  const { id } = await context.params;
  const order = await getAdminOrder(id);

  if (!order) {
    return new NextResponse('Order not found', { status: 404 });
  }

  try {
    // Generate PDF
    const pdfBuffer = await renderToBuffer(PackingSlipDocument({ order }));

    // Return PDF with download headers
    return new NextResponse(pdfBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="packing-slip-${order.orderNumber}.pdf"`,
      },
    });
  } catch (error) {
    console.error('Failed to generate packing slip PDF:', error);
    return new NextResponse('Failed to generate PDF', { status: 500 });
  }
}
