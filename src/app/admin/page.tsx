'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useDoc } from '@/firebase';
import Header from '@/components/layout/Header';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import ProductsPage from './products/page';
import OrdersPage from './orders/page';
import DashboardPage from './dashboard/page';
import UsersPage from './users/page';
import CategoriesPage from './categories/page';
import CouponsPage from './coupons/page';

type UserProfile = {
  id: string;
  role: 'admin' | 'user';
  displayName: string;
};

export default function AdminPage() {
  const { user, loading: userLoading } = useUser();
  const { toast } = useToast();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('dashboard');

  const userDocRefPath = useMemo(() => {
    if (!user?.uid) return '';
    return `users/${user.uid}`;
  }, [user?.uid]);

  const { data: userProfile, loading: profileLoading } = useDoc<UserProfile>(userDocRefPath);
  
  const loading = userLoading || profileLoading;

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/admin/login');
      } else if (userProfile && userProfile.role !== 'admin') {
        toast({
          variant: 'destructive',
          title: 'Access Denied',
          description: 'You do not have permission to view this page.',
        });
        router.push('/');
      }
    }
  }, [loading, user, userProfile, router, toast]);

  if (loading) {
    return (
      <div className="flex min-h-screen w-full flex-col items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Verifying access...</p>
      </div>
    );
  }

  if (userProfile?.role === 'admin') {
    return (
      <div className="flex min-h-screen w-full flex-col">
        <Header />
        <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
            <Tabs defaultValue="dashboard" value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-6">
                    <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
                    <TabsTrigger value="products">Products</TabsTrigger>
                    <TabsTrigger value="orders">Orders</TabsTrigger>
                    <TabsTrigger value="categories">Categories</TabsTrigger>
                    <TabsTrigger value="coupons">Coupons</TabsTrigger>
                    <TabsTrigger value="users">Users</TabsTrigger>
                </TabsList>
                <TabsContent value="dashboard">
                    <DashboardPage />
                </TabsContent>
                <TabsContent value="products">
                    <ProductsPage />
                </TabsContent>
                <TabsContent value="orders">
                    <OrdersPage />
                </TabsContent>
                 <TabsContent value="categories">
                    <CategoriesPage />
                </TabsContent>
                 <TabsContent value="coupons">
                    <CouponsPage />
                </TabsContent>
                <TabsContent value="users">
                    <UsersPage />
                </TabsContent>
            </Tabs>
        </main>
      </div>
    );
  }

  // This will show briefly while redirecting or if unauthorized
  return (
      <div className="flex min-h-screen w-full flex-col items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Verifying access...</p>
      </div>
    );
}
