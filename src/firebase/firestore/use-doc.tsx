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

export function useDoc<T extends DocumentData>(
  collectionName: string,
  docId: string
) {
  const db = useFirestore();
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);

  const memoizedDocRef = useMemo(() => {
    if (!db || !collectionName || !docId) return null;
    return doc(db, collectionName, docId) as DocumentReference<T>;
  }, [db, collectionName, docId]);

  useEffect(() => {
    if (!memoizedDocRef) {
      setLoading(false);
      return;
    }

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
        console.error(`Error fetching document ${collectionName}/${docId}:`, error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [memoizedDocRef, collectionName, docId]);

  return { data, loading };
}
