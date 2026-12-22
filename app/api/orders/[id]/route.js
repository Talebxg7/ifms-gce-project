import { NextResponse } from 'next/server';
import { isApiAuthorized } from '@/lib/apiAuth';
import { deletePendingOrder } from '@/lib/db/orders';

export async function DELETE(request, { params }) {
  const authorized = await isApiAuthorized(request);
  if (!authorized) {
    return NextResponse.json(
      { error: 'Unauthorized. Sign in or provide a valid x-api-key header.' },
      { status: 401 }
    );
  }

  const { id } = await params;
  const orderId = Number(id);

  if (!Number.isInteger(orderId) || orderId <= 0) {
    return NextResponse.json(
      { error: 'Invalid order ID.' },
      { status: 400 }
    );
  }

  const result = deletePendingOrder(orderId);

  if (result.status === 'not_found') {
    return NextResponse.json(
      { error: `Order #${orderId} not found.` },
      { status: 404 }
    );
  }

  if (result.status === 'not_pending') {
    return NextResponse.json(
      {
        error: `Cannot delete order #${orderId} because its status is "${result.currentStatus}". Only pending orders can be deleted.`,
      },
      { status: 409 }
    );
  }

  return NextResponse.json({
    message: `Pending order #${orderId} deleted and vehicle released.`,
  });
}
