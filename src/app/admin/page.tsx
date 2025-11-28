'use client';

import { useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useDoc, useFirestore } from '@/firebase';
import Header from '@/components/layout/Header';
import { Loader2 } from 'lucide-react';
import { doc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import ProductsPage from './products/page';

type UserProfile = {
  id: string;
  role: 'admin' | 'user';
  displayName: string;
};

export default function AdminPage() {
  const { user, loading: userLoading } = useUser();
  const { toast } = useToast();
  const router = useRouter();

  const userDocRefPath = useMemo(() => {
    if (!user?.uid) return '';
    return `users/${user.uid}`;
  }, [user?.uid]);

  const { data: userProfile, loading: profileLoading } = useDoc<UserProfile>(userDocRefPath);
  
  const loading = userLoading || profileLoading;
  const isAuthorized = !loading && user && userProfile && userProfile.role === 'admin';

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

  if (isAuthorized) {
    return (
      <div className="flex min-h-screen w-full flex-col">
        <Header />
        <main className="flex-1">
          <div className="container mx-auto px-4 py-6 sm:px-6 lg:px-8">
            <ProductsPage />
          </div>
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
