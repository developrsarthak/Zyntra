'use client';

import * as React from 'react';
import { useState } from 'react';
import { useCollection, useFirestore } from '@/firebase';
import type { Coupon } from '@/lib/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Loader2, MoreHorizontal, PlusCircle, Trash2, Calendar as CalendarIcon } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { doc, addDoc, updateDoc, deleteDoc, collection, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';


const couponSchema = z.object({
  code: z.string().min(3, 'Code must be at least 3 characters').transform(v => v.toUpperCase()),
  discountPercentage: z.coerce.number().min(1, 'Discount must be at least 1%').max(100, 'Discount cannot exceed 100%'),
  expiresAt: z.date({ required_error: "Expiration date is required." }),
  isActive: z.boolean().default(true),
});

type CouponFormValues = z.infer<typeof couponSchema>;

function CouponDialog({
  coupon,
  onClose,
}: {
  coupon?: Coupon;
  onClose: () => void;
}) {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const isEditing = !!coupon;

  const form = useForm<CouponFormValues>({
    resolver: zodResolver(couponSchema),
    defaultValues: isEditing ? {
        code: coupon.code,
        discountPercentage: coupon.discountPercentage,
        expiresAt: (coupon.expiresAt as any).toDate(),
        isActive: coupon.isActive,
    } : {
        code: '',
        discountPercentage: 10,
        isActive: true
    },
  });

  const onSubmit = async (values: CouponFormValues) => {
    setLoading(true);
    try {
      const couponId = values.code;

      if (isEditing) {
        const couponRef = doc(firestore, 'coupons', coupon.id!);
        await updateDoc(couponRef, {
            ...values,
            expiresAt: Timestamp.fromDate(values.expiresAt),
        });
        toast({ title: 'Coupon Updated' });
      } else {
        const couponRef = doc(firestore, 'coupons', couponId);
        await addDoc(collection(firestore, 'coupons'), {
          ...values,
          id: couponId,
          createdAt: serverTimestamp(),
        });
        toast({ title: 'Coupon Added' });
      }
      onClose();
    } catch (error: any) {
      console.error('Error saving coupon:', error);
      const permissionError = new FirestorePermissionError({
        path: isEditing ? `coupons/${coupon.id}` : 'coupons',
        operation: isEditing ? 'update' : 'create',
        requestResourceData: values,
      });
      errorEmitter.emit('permission-error', permissionError);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.code === 'already-exists' ? 'A coupon with this code already exists.' : 'Failed to save coupon.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit' : 'Add'} Coupon</DialogTitle>
          <DialogDescription>
            {isEditing ? 'Update the' : 'Create a new'} coupon for your customers.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <FormField
            control={form.control}
            name="code"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Coupon Code</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. SUMMER25" {...field} disabled={isEditing} />
                </FormControl>
                 <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="discountPercentage"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Discount Percentage</FormLabel>
                <FormControl>
                   <Input type="number" placeholder="e.g. 25" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
           <FormField
            control={form.control}
            name="expiresAt"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>Expiration Date</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-full pl-3 text-left font-normal",
                          !field.value && "text-muted-foreground"
                        )}
                      >
                        {field.value ? (
                          format(field.value, "PPP")
                        ) : (
                          <span>Pick a date</span>
                        )}
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                      disabled={(date) => date < new Date()}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />
           <FormField
            control={form.control}
            name="isActive"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                <div className="space-y-0.5">
                  <FormLabel>Active</FormLabel>
                   <DialogDescription>
                    Customers can use this coupon.
                  </DialogDescription>
                </div>
                <FormControl>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
              </FormItem>
            )}
          />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isEditing ? 'Save Changes' : 'Create Coupon'}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  );
}

export default function CouponsPage() {
  const { data: coupons, loading } = useCollection<Coupon>('coupons');
  const firestore = useFirestore();
  const { toast } = useToast();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [selectedCoupon, setSelectedCoupon] = useState<Coupon | undefined>(undefined);

  const openDialog = (coupon?: Coupon) => {
    setSelectedCoupon(coupon);
    setIsDialogOpen(true);
  };

  const openAlert = (coupon: Coupon) => {
    setSelectedCoupon(coupon);
    setIsAlertOpen(true);
  };

  const handleDelete = async () => {
    if (!selectedCoupon || !selectedCoupon.id) return;
    try {
      const couponRef = doc(firestore, 'coupons', selectedCoupon.id);
      await deleteDoc(couponRef);
      toast({ title: 'Coupon Deleted' });
    } catch (error) {
      console.error('Error deleting coupon:', error);
       const permissionError = new FirestorePermissionError({
        path: `coupons/${selectedCoupon.id}`,
        operation: 'delete',
      });
      errorEmitter.emit('permission-error', permissionError);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to delete coupon.',
      });
    }
    setIsAlertOpen(false);
    setSelectedCoupon(undefined);
  };
  
   const handleStatusToggle = async (coupon: Coupon) => {
    const couponRef = doc(firestore, 'coupons', coupon.id!);
    try {
        await updateDoc(couponRef, { isActive: !coupon.isActive });
        toast({ title: `Coupon ${coupon.isActive ? 'deactivated' : 'activated'}` });
    } catch (e) {
        toast({ variant: 'destructive', title: "Error", description: "Could not update coupon status."})
    }
  };

  return (
    <>
      <div className="flex items-center">
        <div className="ml-auto flex items-center gap-2">
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="h-8 gap-1" onClick={() => openDialog()}>
                <PlusCircle className="h-3.5 w-3.5" />
                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                  Add Coupon
                </span>
              </Button>
            </DialogTrigger>
            <DialogContent>
              <CouponDialog
                coupon={selectedCoupon}
                onClose={() => {
                  setIsDialogOpen(false);
                  setSelectedCoupon(undefined);
                }}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Coupons</CardTitle>
          <CardDescription>
            Manage your discount coupons.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Discount</TableHead>
                  <TableHead>Expires</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {coupons.map((coupon) => (
                    <TableRow key={coupon.id}>
                        <TableCell className="font-medium">{coupon.code}</TableCell>
                        <TableCell>{coupon.discountPercentage}%</TableCell>
                        <TableCell>{format((coupon.expiresAt as any).toDate(), 'PPP')}</TableCell>
                        <TableCell>
                            <Badge variant={coupon.isActive ? 'default' : 'secondary'}>
                                {coupon.isActive ? 'Active' : 'Inactive'}
                            </Badge>
                        </TableCell>
                        <TableCell>
                            <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button
                                aria-haspopup="true"
                                size="icon"
                                variant="ghost"
                                >
                                <MoreHorizontal className="h-4 w-4" />
                                <span className="sr-only">Toggle menu</span>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                <DropdownMenuItem onSelect={() => handleStatusToggle(coupon)}>
                                    {coupon.isActive ? 'Deactivate' : 'Activate'}
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                onSelect={() => openAlert(coupon)}
                                className="text-destructive"
                                >
                                Delete
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                            </DropdownMenu>
                        </TableCell>
                    </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
      <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the coupon.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Continue</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
