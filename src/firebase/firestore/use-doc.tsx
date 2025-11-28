'use client';
import { useState, useEffect, useMemo } from 'react';
import { doc, onSnapshot, type DocumentReference } from 'firebase/firestore';
import { useFirestore } from '@/firebase/provider';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

interface DocumentData {
  id: string;
  [key: string]: any;
}

export function useDoc<T extends DocumentData>(docPath: string) {
  const db = useFirestore();
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);

  const memoizedDocRef = useMemo(() => {
    if (!db || !docPath) return null;
    // docPath is expected to be like 'collectionName/docId'
    return doc(db, docPath) as DocumentReference<T>;
  }, [db, docPath]);

  useEffect(() => {
    if (!memoizedDocRef) {
      setData(null);
      setLoading(!docPath); // If docPath is empty, we are still loading, otherwise no doc to fetch.
      return;
    }

    setLoading(true);
    const unsubscribe = onSnapshot(
      memoizedDocRef,
      (doc) => {
        if (doc.exists()) {
          setData({ id: doc.id, ...doc.data() } as T);
        } else {
          setData(null);
        }
        setLoading(false);
      },
      (error) => {
        const permissionError = new FirestorePermissionError({
          path: memoizedDocRef.path,
          operation: 'get',
        });
        errorEmitter.emit('permission-error', permissionError);
        console.error(`Error fetching document ${docPath}:`, error);
        setData(null);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [memoizedDocRef, docPath]);

  return { data, loading };
}
