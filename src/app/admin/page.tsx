'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useDoc } from '@/firebase';
import Header from '@/components/layout/Header';
import { Loader2 } from 'lucide-react';

type UserProfile = {
  id: string;
  role: 'admin' | 'user';
};

export default function AdminPage() {
  const { user, loading: userLoading } = useUser();
  const router = useRouter();

  // Fetch user profile from Firestore
  const { data: userProfile, loading: profileLoading } = useDoc<UserProfile>(
    'users',
    user?.uid || '---' // Use a placeholder ID if user is not available
  );

  const loading = userLoading || profileLoading;

  useEffect(() => {
    // If not loading and user is not found or is not an admin, redirect
    if (!loading && (!user || userProfile?.role !== 'admin')) {
      router.push('/');
    }
  }, [user, userProfile, loading, router]);

  // Show a loading screen while we verify the user's role
  if (loading || !user || userProfile?.role !== 'admin') {
    return (
      <div className="flex min-h-screen w-full flex-col items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Verifying access...</p>
      </div>
    );
  }

  // If user is an admin, render the admin panel
  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold font-headline">Admin Panel</h1>
            <p className="text-muted-foreground">
              Welcome, {user.displayName || 'Admin'}! Manage your products here.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
