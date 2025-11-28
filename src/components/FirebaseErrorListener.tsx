'use client';

import { useEffect } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';
import { useToast } from '@/hooks/use-toast';
import { FirestorePermissionError } from '@/firebase/errors';

export function FirebaseErrorListener() {
  const { toast } = useToast();

  useEffect(() => {
    const handleError = (error: FirestorePermissionError) => {
      console.error(error); // Also log the full error for debugging

      toast({
        variant: 'destructive',
        title: 'Permission Denied',
        description: (
          <div className="mt-2 w-full rounded-md bg-destructive-foreground/10 p-2">
            <p className="text-xs text-destructive-foreground">
              A Firestore operation was blocked by your security rules. Check the browser console for details.
            </p>
          </div>
        ),
      });
    };

    errorEmitter.on('permission-error', handleError);

    return () => {
      errorEmitter.off('permission-error', handleError);
    };
  }, [toast]);

  return null;
}
