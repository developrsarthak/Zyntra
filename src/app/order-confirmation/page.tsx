'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { useDoc } from '@/firebase';
import type { Order } from '@/lib/types';
import Header from '@/components/layout/Header';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import Image from 'next/image';

function OrderConfirmationContent() {
    const searchParams = useSearchParams();
    const orderId = searchParams.get('orderId');

    const { data: order, loading } = useDoc<Order>(`orders/${orderId}`);

    if (loading) {
        return <Loader2 className="h-12 w-12 animate-spin text-primary" />;
    }

    if (!order) {
        return <p>Order not found.</p>;
    }
    
    return (
        <Card className="w-full max-w-2xl">
          <CardHeader className="items-center text-center">
            <CheckCircle2 className="h-16 w-16 text-green-500 mb-4" />
            <CardTitle className="text-2xl">Thank you for your order!</CardTitle>
            <p className="text-muted-foreground">
              Your order #{order.orderNumber} has been placed successfully.
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
                <h3 className="font-semibold">Order Summary</h3>
                 {order.items.map(item => (
                    <div key={item.productId} className="flex justify-between items-center text-sm">
                        <div className="flex items-center gap-3">
                            <Image src={item.imageUrl} alt={item.name} width={50} height={60} className="rounded-md aspect-[3/4] object-cover"/>
                            <div>
                                <p className="font-medium">{item.name}</p>
                                <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                            </div>
                        </div>
                        <span className="font-medium">₹{(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                ))}
            </div>
            <Separator />
            <div className="grid sm:grid-cols-2 gap-4 text-sm">
                <div>
                    <h3 className="font-semibold mb-2">Shipping Address</h3>
                    <address className="not-italic text-muted-foreground">
                        {order.shippingAddress.name}<br />
                        {order.shippingAddress.address}<br />
                        {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zip}<br/>
                        {order.shippingAddress.phone}
                    </address>
                </div>
                 <div>
                    <h3 className="font-semibold mb-2">Payment Information</h3>
                    <div className="text-muted-foreground space-y-1">
                      <p>Payment Method: {order.paymentMethod}</p>
                      {order.coupon && (
                        <>
                           <p className="flex justify-between">
                              <span>Subtotal:</span>
                              <span>₹{order.subtotal.toFixed(2)}</span>
                           </p>
                            <p className="flex justify-between text-green-600">
                                <span>Discount ({order.coupon.code}):</span>
                                <span>-₹{order.coupon.discount.toFixed(2)}</span>
                            </p>
                        </>
                      )}
                      <p className="flex justify-between font-bold text-foreground">
                        <span>Total:</span>
                        <span>₹{order.total.toFixed(2)}</span>
                      </p>
                    </div>
                </div>
            </div>
          </CardContent>
          <CardFooter className="justify-center">
            <Button asChild>
              <Link href="/">Continue Shopping</Link>
            </Button>
          </CardFooter>
        </Card>
    )
}

export default function OrderConfirmationPage() {
    return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex-1 flex items-center justify-center p-4">
        <Suspense fallback={<Loader2 className="h-12 w-12 animate-spin text-primary" />}>
          <OrderConfirmationContent />
        </Suspense>
      </main>
    </div>
  );
}
