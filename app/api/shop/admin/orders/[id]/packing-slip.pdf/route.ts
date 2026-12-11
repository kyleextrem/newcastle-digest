import { NextResponse } from 'next/server';
import { getAdminOrder } from '@/lib/shop-admin-orders';
import { getShopAdminSession } from '@/lib/shop-admin-session';
import { generatePackingSlipPdf } from '@/lib/shop-packing-slip-pdf';
import '@/lib/shop-packing-slip-pdf-fonts';

export const dynamic = 'force-dynamic';

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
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
    const pdfBuffer = await generatePackingSlipPdf(order);

    return new NextResponse(new Uint8Array(pdfBuffer), {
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
