'use client';
import { useState, useEffect, useMemo } from 'react';
import {
  collection,
  onSnapshot,
  query,
  where,
  type CollectionReference,
  type Query,
} from 'firebase/firestore';
import { useFirestore } from '@/firebase/provider';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

interface DocumentData {
  id: string;
  [key: string]: any;
}

export function useCollection<T extends DocumentData>(
  collectionPath: string,
  options?: {
    where?: [string, '==' | 'in' | 'array-contains', any];
  }
) {
  const db = useFirestore();
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);

  const memoizedQuery = useMemo(() => {
    if (!db || !collectionPath) return null;

    let q: Query | CollectionReference = collection(db, collectionPath);

    if (options?.where) {
      const [field, op, value] = options.where;
      // When `value` is explicitly `undefined`, it means a dependency is not ready.
      // We return 'waiting' to signify that the query should not run yet.
      if (value === undefined) {
        return 'waiting';
      }
      // If value is falsy (null, empty string etc.), we also don't run the query.
      if (value) {
        q = query(q, where(field, op, value));
      } else {
        return null;
      }
    }
    return q;
  }, [db, collectionPath, options?.where]);

  useEffect(() => {
    if (memoizedQuery === 'waiting') {
      setLoading(true);
      setData([]); // Clear data while waiting for dependencies
      return;
    }
    
    if (!memoizedQuery) {
      setLoading(false);
      setData([]);
      return;
    }

    setLoading(true);
    const unsubscribe = onSnapshot(
      memoizedQuery,
      (snapshot) => {
        const result: T[] = [];
        snapshot.forEach((doc) => {
          result.push({ id: doc.id, ...doc.data() } as T);
        });
        setData(result);
        setLoading(false);
      },
      (error) => {
        const path = (memoizedQuery as CollectionReference).path || collectionPath;
        const permissionError = new FirestorePermissionError({
          path: path,
          operation: 'list',
        });
        errorEmitter.emit('permission-error', permissionError);
        console.error(`Error fetching collection ${collectionPath}:`, error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [memoizedQuery, collectionPath]);

  return { data, loading };
}
