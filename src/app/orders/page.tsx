'use client';

import { useCollection, useUser } from '@/firebase';
import type { Order } from '@/lib/types';
import Header from '@/components/layout/Header';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Loader2, ShoppingBag } from 'lucide-react';
import Image from 'next/image';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function OrdersPage() {
  const { user, loading: userLoading } = useUser();
  
  // Conditionally set the where clause to only run when user.uid is available
  const { data: orders, loading: ordersLoading } = useCollection<Order>('orders', {
    where: user ? ['userId', '==', user.uid] : undefined,
  });

  const loading = userLoading || ordersLoading;

  const sortedOrders = orders.sort((a, b) => {
    const dateA = (a.createdAt as any)?.toDate ? (a.createdAt as any).toDate() : new Date(0);
    const dateB = (b.createdAt as any)?.toDate ? (b.createdAt as any).toDate() : new Date(0);
    return dateB.getTime() - dateA.getTime();
  });


  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold font-headline mb-6">My Orders</h1>

          {loading && (
            <div className="flex justify-center items-center h-64">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
          )}

          {!loading && orders.length === 0 && (
            <div className="text-center py-20">
              <ShoppingBag className="mx-auto h-16 w-16 text-muted-foreground" />
              <h2 className="mt-4 text-xl font-semibold">No orders yet</h2>
              <p className="mt-2 text-muted-foreground">
                You haven&apos;t placed any orders.
              </p>
            </div>
          )}

          {!loading && sortedOrders.length > 0 && (
            <Card>
              <CardContent className="p-0">
                <Accordion type="single" collapsible className="w-full">
                  {sortedOrders.map((order) => (
                    <AccordionItem value={order.id!} key={order.id}>
                      <AccordionTrigger className="p-6">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between w-full text-left">
                            <div className="mb-2 sm:mb-0">
                                <p className="font-bold text-base">Order #{order.orderNumber}</p>
                                <p className="text-sm text-muted-foreground">
                                    {order.createdAt ? format(new Date((order.createdAt as any)?.toDate()), 'PPP') : 'N/A'}
                                </p>
                            </div>
                            <div className="flex items-center gap-4">
                                <p className="font-bold text-base">₹{order.total.toFixed(2)}</p>
                                <Badge variant={order.status === 'Delivered' ? 'default' : 'secondary'}>
                                    {order.status}
                                </Badge>
                            </div>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="px-6 pb-6">
                        <div className="space-y-4">
                          {order.items.map((item) => (
                             <div key={item.id} className="flex justify-between items-center text-sm">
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
                                    <h3 className="font-semibold mb-2">Payment</h3>
                                    <p className="text-muted-foreground">
                                        {order.paymentMethod}
                                    </p>
                                     {order.trackingLink && (
                                      <div className="mt-2">
                                        <h3 className="font-semibold mb-1">Tracking</h3>
                                         <Button variant="link" size="sm" asChild className="p-0 h-auto">
                                          <Link href={order.trackingLink} target="_blank" rel="noopener noreferrer">
                                            Track your package
                                          </Link>
                                        </Button>
                                      </div>
                                    )}
                                </div>
                            </div>
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
