'use client';

import { useState } from 'react';
import { useCollection, useUser, useFirestore } from '@/firebase';
import { Review, UserProfile } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../ui/card';
import { Textarea } from '../ui/textarea';
import { Loader2, Star, Send } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { doc, setDoc, serverTimestamp, updateDoc, increment } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { useDoc } from '@/firebase/firestore/use-doc';

function StarRating({ rating, onRate, interactive = true }: { rating: number, onRate?: (rating: number) => void, interactive?: boolean }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`h-5 w-5 ${
            star <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'
          } ${interactive ? 'cursor-pointer' : ''}`}
          onClick={() => interactive && onRate?.(star)}
        />
      ))}
    </div>
  );
}

function ReviewForm({ productId }: { productId: string }) {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast({ variant: 'destructive', title: 'You must be logged in to post a review.' });
      return;
    }
    if (rating === 0 || !comment.trim()) {
      toast({ variant: 'destructive', title: 'Please provide a rating and a comment.' });
      return;
    }

    setLoading(true);

    const reviewRef = doc(firestore, `products/${productId}/reviews`, user.uid);
    const productRef = doc(firestore, 'products', productId);

    const newReview: Omit<Review, 'id'> = {
      userId: user.uid,
      userName: user.displayName || 'Anonymous',
      userImage: user.photoURL,
      productId: productId,
      rating,
      comment,
      createdAt: serverTimestamp(),
    };

    try {
      await setDoc(reviewRef, newReview);
      // This is a simplified way to update average rating.
      // For a production app, a Cloud Function would be more robust.
      await updateDoc(productRef, {
          reviews: increment(1),
          // A more complex calculation would be needed for a true average
      });

      toast({ title: 'Review Submitted!', description: 'Thank you for your feedback.' });
      setRating(0);
      setComment('');
    } catch (error) {
      console.error("Error submitting review:", error);
      const permissionError = new FirestorePermissionError({
          path: reviewRef.path,
          operation: 'create',
          requestResourceData: newReview
      });
      errorEmitter.emit('permission-error', permissionError);
      toast({ variant: 'destructive', title: 'Error', description: 'Could not submit your review.' });
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <CardDescription>
        You must be logged in to write a review.
      </CardDescription>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <div className="grid gap-2">
        <label className="font-medium">Your Rating</label>
        <StarRating rating={rating} onRate={setRating} />
      </div>
      <div className="grid gap-2">
        <label htmlFor="comment" className="font-medium">Your Review</label>
        <Textarea
          id="comment"
          placeholder="What did you like or dislike?"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
      </div>
      <Button disabled={loading}>
        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Submit Review
      </Button>
    </form>
  );
}


function ReviewItem({ review }: { review: Review }) {
  const getInitials = (name?: string | null) => {
    if (!name) return 'A';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('');
  };

  return (
    <div className="flex gap-4 py-4">
      <Avatar>
        <AvatarImage src={review.userImage || ''} alt={review.userName} />
        <AvatarFallback>{getInitials(review.userName)}</AvatarFallback>
      </Avatar>
      <div className="flex-1">
        <div className="flex items-center justify-between">
            <p className="font-semibold">{review.userName}</p>
            <p className="text-xs text-muted-foreground">
                {review.createdAt ? formatDistanceToNow((review.createdAt as any).toDate(), { addSuffix: true }) : ''}
            </p>
        </div>
        <StarRating rating={review.rating} interactive={false} />
        <p className="mt-2 text-muted-foreground">{review.comment}</p>
      </div>
    </div>
  )
}

export default function ProductReviews({ productId }: { productId: string }) {
  const { data: reviews, loading } = useCollection<Review>(`products/${productId}/reviews`);
  const { user } = useUser();
  const { data: userReview, loading: userReviewLoading } = useDoc<Review>(user ? `products/${productId}/reviews/${user.uid}` : '');

  const hasUserReviewed = !!userReview;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Customer Reviews ({reviews.length})</CardTitle>
      </CardHeader>
      <CardContent className="grid md:grid-cols-2 gap-8 divide-x">
        <div className="flex flex-col gap-4 pr-8">
          {loading && <Loader2 className="h-8 w-8 animate-spin mx-auto" />}
          {!loading && reviews.length === 0 && (
            <p className="text-muted-foreground">No reviews yet. Be the first!</p>
          )}
          {!loading && reviews.map((review, index) => (
            <div key={review.id}>
              <ReviewItem review={review} />
              {index < reviews.length - 1 && <Separator />}
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-4 pl-8">
            <h3 className="font-semibold text-lg">Write a Review</h3>
            {userReviewLoading ? <Loader2 className="animate-spin" /> : hasUserReviewed ? (
                <div>
                    <p className="text-muted-foreground mb-2">You've already reviewed this product.</p>
                    <ReviewItem review={userReview!} />
                </div>
            ) : (
                <ReviewForm productId={productId} />
            )}
        </div>
      </CardContent>
    </Card>
  );
}
