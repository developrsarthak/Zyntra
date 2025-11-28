import Image from 'next/image';
import Link from 'next/link';
import { Star, Heart } from 'lucide-react';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { Product } from '@/lib/types';
import { cn } from '@/lib/utils';
import { useWishlist } from '@/context/WishlistContext';

type ProductCardProps = {
  product: Product;
};

export default function ProductCard({ product }: ProductCardProps) {
  const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist();

  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigating to product page
    e.stopPropagation();
    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product.id);
    }
  };
  
  const isWishlisted = isInWishlist(product.id);

  return (
    <Link href={`/products/${product.id}`} className="group block h-full">
      <Card className="h-full flex flex-col overflow-hidden rounded-xl shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
        <CardHeader className="p-0">
          <div className="relative aspect-[3/4] w-full">
            <Image
              src={product.imageUrl}
              alt={product.name}
              width={600}
              height={800}
              className="object-cover"
              data-ai-hint={product.imageHint}
            />
             <Button
              size="icon"
              variant="secondary"
              className="absolute top-2 right-2 h-8 w-8 rounded-full bg-background/70 hover:bg-background"
              onClick={handleWishlistToggle}
            >
              <Heart className={cn("h-4 w-4", isWishlisted && "fill-destructive text-destructive")} />
              <span className="sr-only">
                {isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              </span>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-4 flex-grow">
          <h3 className="font-semibold text-base leading-tight truncate group-hover:text-primary">
            {product.name}
          </h3>
          <p className="text-sm text-muted-foreground mt-1">{product.seller}</p>
        </CardContent>
        <CardFooter className="flex justify-between items-center p-4 pt-0">
          <p className="font-bold text-lg">₹{product.price.toFixed(2)}</p>
          <div className="flex items-center gap-1">
            <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
            <span className="text-sm font-medium text-muted-foreground">
              {product.rating.toFixed(1)}
            </span>
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
}
