'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { signOut } from 'firebase/auth';
import { useAuth } from '@/firebase';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function SignOutPage() {
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    const performSignOut = async () => {
      try {
        await signOut(auth);
        toast({
          title: 'Signed Out',
          description: "You've been successfully signed out.",
        });
        router.push('/');
      } catch (error) {
        console.error('Sign out error:', error);
        toast({
          variant: 'destructive',
          title: 'Sign Out Failed',
          description: 'Could not sign you out. Please try again.',
        });
        router.push('/');
      }
    };

    performSignOut();
  }, [auth, router, toast]);

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center">
      <Loader2 className="h-12 w-12 animate-spin text-primary" />
      <p className="mt-4 text-muted-foreground">Signing you out...</p>
    </div>
  );
}
