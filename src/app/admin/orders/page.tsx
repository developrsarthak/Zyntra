'use client';

import { useState } from 'react';
import { useCollection, useFirestore } from '@/firebase';
import type { Order } from '@/lib/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Loader2, MoreHorizontal } from 'lucide-react';
import { format } from 'date-fns';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { doc, updateDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import Image from 'next/image';
import { Separator } from '@/components/ui/separator';
import Link from 'next/link';
import Header from '@/components/layout/Header';

function OrdersView() {
  const { data: orders, loading } = useCollection<Order>('orders');
  const firestore = useFirestore();
  const { toast } = useToast();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isDispatchAlertOpen, setIsDispatchAlertOpen] = useState(false);
  const [trackingLink, setTrackingLink] = useState('');

  const sortedOrders = orders.sort((a, b) => {
    const dateA = (a.createdAt as any)?.toDate ? (a.createdAt as any).toDate() : new Date(0);
    const dateB = (b.createdAt as any)?.toDate ? (b.createdAt as any).toDate() : new Date(0);
    return dateB.getTime() - dateA.getTime();
  });

  const handleStatusUpdate = async (orderId: string, status: Order['status'], trackingLink?: string) => {
    if (!firestore || !orderId) return;

    const orderRef = doc(firestore, 'orders', orderId);
    const updateData: { status: Order['status']; trackingLink?: string } = { status };
    if (trackingLink) {
      updateData.trackingLink = trackingLink;
    }

    try {
      await updateDoc(orderRef, updateData);
      toast({
        title: 'Order Updated',
        description: `Order status changed to ${status}.`,
      });
    } catch (error) {
      console.error("Error updating order status:", error);
      const permissionError = new FirestorePermissionError({
        path: orderRef.path,
        operation: 'update',
        requestResourceData: updateData,
      });
      errorEmitter.emit('permission-error', permissionError);
      toast({
        variant: 'destructive',
        title: 'Update Failed',
        description: 'Could not update order status.',
      });
    }
  };
  
  const openDispatchDialog = (order: Order) => {
    setSelectedOrder(order);
    setTrackingLink(order.trackingLink || '');
    setIsDispatchAlertOpen(true);
  };
  
  const handleDispatchConfirm = () => {
    if (selectedOrder) {
      handleStatusUpdate(selectedOrder.id!, 'Dispatched', trackingLink);
    }
    setIsDispatchAlertOpen(false);
    setSelectedOrder(null);
    setTrackingLink('');
  };

  const openOrderDetails = (order: Order) => {
    setSelectedOrder(order);
    setIsDetailsOpen(true);
  };


  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <>
    <Card>
      <CardHeader>
        <CardTitle>Orders</CardTitle>
        <CardDescription>
          View and manage all customer orders.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order ID</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="hidden md:table-cell">Total</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedOrders.map((order) => (
              <TableRow key={order.id}>
                <TableCell className="font-medium">#{order.orderNumber}</TableCell>
                <TableCell>{order.shippingAddress.name}</TableCell>
                <TableCell>
                  {order.createdAt ? format(new Date((order.createdAt as any)?.toDate()), 'PPP') : 'N/A'}
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  ₹{order.total.toFixed(2)}
                </TableCell>
                <TableCell>
                  <Badge variant={order.status === 'Delivered' ? 'default' : 'secondary'}>
                    {order.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button aria-haspopup="true" size="icon" variant="ghost">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Toggle menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuItem onSelect={() => openOrderDetails(order)}>View Details</DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onSelect={() => handleStatusUpdate(order.id!, 'Shipped')}>
                        Mark as Shipped
                      </DropdownMenuItem>
                       <DropdownMenuItem onSelect={() => openDispatchDialog(order)}>
                        Mark as Dispatched
                      </DropdownMenuItem>
                      <DropdownMenuItem onSelect={() => handleStatusUpdate(order.id!, 'Delivered')}>
                        Mark as Delivered
                      </DropdownMenuItem>
                       <DropdownMenuItem onSelect={() => handleStatusUpdate(order.id!, 'Cancelled')}>
                        Mark as Cancelled
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>

    {/* Order Details Dialog */}
    <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="sm:max-w-[625px]">
            <DialogHeader>
            <DialogTitle>Order #{selectedOrder?.orderNumber}</DialogTitle>
            <DialogDescription>
                Placed on {selectedOrder?.createdAt ? format(new Date((selectedOrder.createdAt as any)?.toDate()), 'PPP p') : 'N/A'}
            </DialogDescription>
            </DialogHeader>
            {selectedOrder && (
                <div className="grid gap-4 py-4">
                     <div className="space-y-2">
                        <h3 className="font-semibold">Items</h3>
                        {selectedOrder.items.map(item => (
                            <div key={item.id} className="flex justify-between items-center text-sm">
                                <div className="flex items-center gap-3">
                                    <Image src={item.imageUrl} alt={item.name} width={50} height={60} className="rounded-md aspect-[3/4] object-cover"/>
                                    <div>
                                        <p className="font-medium">{item.name}</p>
                                        <p className="text-xs text-muted-foreground">Qty: {item.quantity} | {item.size} / {item.color}</p>
                                    </div>
                                </div>
                                <span className="font-medium">₹{(item.price * item.quantity).toFixed(2)}</span>
                            </div>
                        ))}
                    </div>
                    <Separator/>
                     <div className="grid sm:grid-cols-2 gap-4 text-sm">
                        <div>
                            <h3 className="font-semibold mb-2">Shipping Address</h3>
                            <address className="not-italic text-muted-foreground">
                                {selectedOrder.shippingAddress.name}<br />
                                {selectedOrder.shippingAddress.address}<br />
                                {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state} {selectedOrder.shippingAddress.zip}<br/>
                                {selectedOrder.shippingAddress.phone}
                            </address>
                        </div>
                        <div>
                            <h3 className="font-semibold mb-2">Order Summary</h3>
                            <div className="text-muted-foreground space-y-1">
                                <p className="flex justify-between"><span>Subtotal:</span> <span>₹{selectedOrder.total.toFixed(2)}</span></p>
                                <p className="flex justify-between"><span>Shipping:</span> <span>Free</span></p>
                                <p className="flex justify-between font-bold text-foreground"><span>Total:</span> <span>₹{selectedOrder.total.toFixed(2)}</span></p>
                            </div>
                            {selectedOrder.trackingLink && (
                              <div className="mt-4">
                                <h3 className="font-semibold mb-2">Tracking</h3>
                                <Button variant="outline" size="sm" asChild>
                                  <Link href={selectedOrder.trackingLink} target="_blank" rel="noopener noreferrer">
                                    Track Package
                                  </Link>
                                </Button>
                              </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </DialogContent>
    </Dialog>


    {/* Dispatch Alert Dialog */}
    <AlertDialog open={isDispatchAlertOpen} onOpenChange={setIsDispatchAlertOpen}>
        <AlertDialogContent>
            <AlertDialogHeader>
            <AlertDialogTitle>Mark as Dispatched</AlertDialogTitle>
            <AlertDialogDescription>
                Enter the tracking link for order #{selectedOrder?.orderNumber}. This will update the status to "Dispatched" and save the link.
            </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="tracking-link" className="text-right">
                        Tracking Link
                    </Label>
                    <Input
                        id="tracking-link"
                        value={trackingLink}
                        onChange={(e) => setTrackingLink(e.target.value)}
                        className="col-span-3"
                        placeholder="https://example.com/track/..."
                    />
                </div>
            </div>
            <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDispatchConfirm}>Confirm & Dispatch</AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
    </>
  );
}

export default function OrdersPage() {
    return (
        <div className="flex min-h-screen w-full flex-col">
            <Header />
            <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
                <OrdersView />
            </main>
        </div>
    );
}

    