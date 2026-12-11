import { redirect } from 'next/navigation';

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function PackingSlipRedirect({ params }: PageProps) {
  const { id } = await params;
  // Redirect to PDF download
  redirect(`/api/shop/admin/orders/${id}/packing-slip.pdf`);
}
