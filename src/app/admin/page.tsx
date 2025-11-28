'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useDoc } from '@/firebase';
import Header from '@/components/layout/Header';
import { Loader2 } from 'lucide-react';

type UserProfile = {
  id: string;
  role: 'admin' | 'user';
  displayName: string;
};

export default function AdminPage() {
  const { user, loading: userLoading } = useUser();
  const router = useRouter();

  // Fetch user profile from Firestore, but only if we have a user ID
  const { data: userProfile, loading: profileLoading } = useDoc<UserProfile>(
    'users',
    user?.uid || '' // Pass an empty string if user is not available to prevent hook from running
  );

  const loading = userLoading || (user && profileLoading);

  useEffect(() => {
    // If user and profile are done loading
    if (!loading) {
      // And if there's no user, or the user is not an admin, redirect
      if (!user || userProfile?.role !== 'admin') {
        router.push('/');
      }
    }
  }, [user, userProfile, loading, router]);

  // Show a loading screen while we verify the user's role
  if (loading) {
    return (
      <div className="flex min-h-screen w-full flex-col items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Verifying access...</p>
      </div>
    );
  }

  // If user is an admin, render the admin panel
  if (user && userProfile?.role === 'admin') {
    return (
      <div className="flex min-h-screen w-full flex-col">
        <Header />
        <main className="flex-1">
          <div className="container mx-auto px-4 py-6 sm:px-6 lg:px-8">
            <div className="mb-8">
              <h1 className="text-3xl font-bold font-headline">Admin Panel</h1>
              <p className="text-muted-foreground">
                Welcome, {userProfile.displayName || 'Admin'}! Manage your products here.
              </p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Fallback for any other state, though it should be covered by useEffect redirect
  return null;
}
