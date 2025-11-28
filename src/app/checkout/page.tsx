'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCart } from '@/context/CartContext';
import { useUser, useFirestore, useDoc } from '@/firebase';
import { addDoc, collection, serverTimestamp, doc, getDoc, Timestamp, updateDoc } from 'firebase/firestore';
import Header from '@/components/layout/Header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Ticket } from 'lucide-react';
import Image from 'next/image';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { useEffect, useState, useMemo } from 'react';
import type { Coupon, Order, UserProfile } from '@/lib/types';
import { Checkbox } from '@/components/ui/checkbox';

const addressSchema = z.object({
  name: z.string().min(1, 'Full name is required'),
  address: z.string().min(1, 'Address is required'),
  city: z.string().min(1, 'City is required'),
  state: z.string().min(1, 'State is required'),
  zip: z.string().min(1, 'ZIP code is required'),
  phone: z.string().min(1, 'Phone number is required'),
});

const checkoutFormSchema = addressSchema.extend({
    saveAddress: z.boolean().default(false).optional(),
});

type CheckoutFormValues = z.infer<typeof checkoutFormSchema>;

export default function CheckoutPage() {
  const { user } = useUser();
  const { cart, clearCart } = useCart();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);
  
  const userDocPath = useMemo(() => user ? `users/${user.uid}` : '', [user]);
  const { data: userProfile, loading: userProfileLoading } = useDoc<UserProfile>(userDocPath);


  useEffect(() => {
    setIsClient(true);
  }, []);

  const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const discount = appliedCoupon ? (subtotal * appliedCoupon.discountPercentage) / 100 : 0;
  const total = subtotal - discount;

  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: {
      name: '',
      address: '',
      city: '',
      state: '',
      zip: '',
      phone: '',
      saveAddress: true,
    },
  });

  useEffect(() => {
    if (userProfile?.shippingAddress) {
      form.reset({
        ...form.getValues(),
        ...userProfile.shippingAddress,
      });
    }
  }, [userProfile, form]);

   const handleApplyCoupon = async () => {
    if (!couponCode) return;
    setIsApplyingCoupon(true);
    setCouponError(null);
    setAppliedCoupon(null);

    try {
      const couponRef = doc(firestore, 'coupons', couponCode.toUpperCase());
      const couponSnap = await getDoc(couponRef);

      if (!couponSnap.exists()) {
        setCouponError('Invalid coupon code.');
        return;
      }

      const couponData = couponSnap.data() as Coupon;

      if (!couponData.isActive) {
        setCouponError('This coupon is no longer active.');
        return;
      }

      const expiresAt = (couponData.expiresAt as Timestamp).toDate();
      if (expiresAt < new Date()) {
        setCouponError('This coupon has expired.');
        return;
      }

      setAppliedCoupon({ ...couponData, id: couponSnap.id });
      toast({
        title: 'Coupon Applied!',
        description: `You saved ${couponData.discountPercentage}%!`,
      });
    } catch (error) {
      console.error("Error applying coupon:", error);
      setCouponError('Could not apply coupon. Please try again.');
    } finally {
      setIsApplyingCoupon(false);
    }
  };


  const onSubmit = async (data: CheckoutFormValues) => {
    if (!user || cart.length === 0) {
        toast({
            variant: "destructive",
            title: "Cannot place order",
            description: "You must be logged in and have items in your cart.",
        });
        return;
    }
    setIsSubmitting(true);

    const { saveAddress, ...shippingAddress } = data;

    const orderData: Omit<Order, 'id'> = {
      userId: user.uid,
      items: cart,
      subtotal: subtotal,
      total: total,
      shippingAddress: shippingAddress,
      paymentMethod: 'Cash on Delivery',
      status: 'Pending',
      createdAt: serverTimestamp(),
      orderNumber: `ZYNTRAA-${Date.now()}`
    };

    if (appliedCoupon) {
      orderData.coupon = {
        code: appliedCoupon.code,
        discount: discount,
      };
    }

    try {
      // Save address if requested
      if (saveAddress) {
        const userRef = doc(firestore, 'users', user.uid);
        await updateDoc(userRef, { shippingAddress });
      }
      
      const ordersRef = collection(firestore, 'orders');
      const docRef = await addDoc(ordersRef, orderData);

      // IMPORTANT: Only clear cart after successful order placement
      await clearCart();
      
      toast({
        title: 'Order Placed!',
        description: 'Your order has been successfully placed.',
      });

      router.push(`/order-confirmation?orderId=${docRef.id}`);

    } catch (error) {
      console.error('Error placing order: ', error);
      
      const permissionError = new FirestorePermissionError({
        path: collection(firestore, 'orders').path,
        operation: 'create',
        requestResourceData: orderData,
      });
      errorEmitter.emit('permission-error', permissionError);

      toast({
        variant: 'destructive',
        title: 'Order Failed',
        description: 'There was a problem placing your order. Please try again.',
      });
       setIsSubmitting(false);
    } 
  };

  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold font-headline mb-6">Checkout</h1>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="grid lg:grid-cols-3 gap-8"
            >
              <div className="lg:col-span-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Shipping Address</CardTitle>
                  </CardHeader>
                  <CardContent className="grid md:grid-cols-2 gap-4">
                    {userProfileLoading ? <Loader2 className="animate-spin" /> : (
                    <>
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem className="md:col-span-2">
                          <FormLabel>Full Name</FormLabel>
                          <FormControl>
                            <Input placeholder="John Doe" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="address"
                      render={({ field }) => (
                        <FormItem className="md:col-span-2">
                          <FormLabel>Address</FormLabel>
                          <FormControl>
                            <Input placeholder="123 Main St" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="city"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>City</FormLabel>
                          <FormControl>
                            <Input placeholder="Anytown" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                     <FormField
                      control={form.control}
                      name="state"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>State</FormLabel>
                          <FormControl>
                            <Input placeholder="CA" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                     <FormField
                      control={form.control}
                      name="zip"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>ZIP Code</FormLabel>
                          <FormControl>
                            <Input placeholder="12345" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                     <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone Number</FormLabel>
                          <FormControl>
                            <Input placeholder="(123) 456-7890" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                        control={form.control}
                        name="saveAddress"
                        render={({ field }) => (
                            <FormItem className="md:col-span-2 flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                                <FormControl>
                                    <Checkbox
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                    />
                                </FormControl>
                                <div className="space-y-1 leading-none">
                                    <FormLabel>
                                    Save this address for future use
                                    </FormLabel>
                                </div>
                            </FormItem>
                        )}
                        />
                    </>
                    )}
                  </CardContent>
                </Card>
              </div>

              <div className="lg:col-span-1">
                <Card>
                  <CardHeader>
                    <CardTitle>Order Summary</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                        {isClient && cart.map(item => (
                            <div key={item.id} className="flex justify-between items-center text-sm">
                                <div className="flex items-center gap-2">
                                  <Image src={item.imageUrl} alt={item.name} width={40} height={40} className="rounded-md"/>
                                  <div>
                                    <p className="font-medium truncate max-w-[150px]">{item.name}</p>
                                    <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                                  </div>
                                </div>
                                <span className="font-medium">₹{(item.price * item.quantity).toFixed(2)}</span>
                            </div>
                        ))}
                    </div>
                    <Separator />
                     <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Subtotal</span>
                        <span>₹{subtotal.toFixed(2)}</span>
                      </div>
                       {appliedCoupon && (
                        <div className="flex justify-between text-green-600">
                          <span>Discount ({appliedCoupon.code})</span>
                          <span>-₹{discount.toFixed(2)}</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span>Shipping</span>
                        <span>Free</span>
                      </div>
                    </div>
                    <Separator />
                    <div className="flex justify-between font-bold text-lg">
                      <span>Total</span>
                      <span>₹{total.toFixed(2)}</span>
                    </div>
                     <Separator />
                      <div className="space-y-2">
                        <Label htmlFor="coupon-code">Have a coupon?</Label>
                        <div className="flex space-x-2">
                          <Input
                            id="coupon-code"
                            placeholder="Enter coupon code"
                            value={couponCode}
                            onChange={(e) => setCouponCode(e.target.value)}
                            disabled={isApplyingCoupon || !!appliedCoupon}
                            className="uppercase"
                          />
                          <Button
                            type="button"
                            variant="outline"
                            onClick={handleApplyCoupon}
                            disabled={isApplyingCoupon || !couponCode || !!appliedCoupon}
                          >
                            {isApplyingCoupon ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Apply'}
                          </Button>
                        </div>
                        {couponError && <p className="text-sm text-destructive">{couponError}</p>}
                      </div>
                    <Separator />
                    <div>
                        <h4 className="font-medium mb-2">Payment Method</h4>
                        <p className="text-sm text-muted-foreground">Cash on Delivery</p>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button type="submit" size="lg" className="w-full" disabled={isSubmitting || !isClient || cart.length === 0}>
                        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                        Place Order
                    </Button>
                  </CardFooter>
                </Card>
              </div>
            </form>
          </Form>
        </div>
      </main>
    </div>
  );
}
