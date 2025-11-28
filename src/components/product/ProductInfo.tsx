'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Star, TrendingUp, Share2, ShoppingCart, Loader2, Info, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import type { Product } from '@/lib/types';
import { getShareableProductCaption } from '@/app/actions';
import { useToast } from "@/hooks/use-toast";
import { Badge } from '../ui/badge';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { useCart } from '@/context/CartContext';

type ProductInfoProps = {
  product: Product;
};

export default function ProductInfo({ product }: ProductInfoProps) {
  const [selectedSize, setSelectedSize] = useState(product.sizes[0]);
  const [selectedColor, setSelectedColor] = useState(product.colors[0]);
  const [margin, setMargin] = useState(0);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();
  const { addToCart } = useCart();
  const router = useRouter();

  const finalPrice = product.price + margin;

  const handleShare = async () => {
    startTransition(async () => {
        const { success, message } = await getShareableProductCaption(product, finalPrice);
        if (success) {
            try {
                if (navigator.share) {
                    await navigator.share({
                        title: `Check out ${product.name}`,
                        text: message,
                    });
                } else {
                    await navigator.clipboard.writeText(message);
                    toast({
                        title: "Copied to Clipboard",
                        description: "Product details copied. You can now paste it in any app.",
                    });
                }
            } catch (error) {
                console.error('Sharing failed', error);
                await navigator.clipboard.writeText(message);
                toast({
                    title: "Sharing Failed, Copied Instead",
                    description: "Could not open share dialog. Product details copied to clipboard.",
                    variant: "destructive"
                });
            }
        } else {
            toast({
                title: "AI Caption Failed",
                description: message,
                variant: "destructive"
            });
        }
    });
  };

  const itemPayload = {
      productId: product.id,
      name: product.name,
      price: product.price,
      imageUrl: product.imageUrl,
      quantity: 1,
      size: selectedSize,
      color: selectedColor,
  };

  const handleAddToCart = () => {
    addToCart(itemPayload);
    toast({
      title: "Added to Cart",
      description: `${product.name} has been added to your cart.`,
    });
  };

  const handleBuyNow = () => {
    addToCart(itemPayload);
    router.push('/checkout');
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Badge variant="outline" className="mb-2">{product.category}</Badge>
        <h1 className="text-3xl lg:text-4xl font-bold font-headline">{product.name}</h1>
        <div className="flex items-center gap-4 mt-2">
            <div className="flex items-center gap-1">
                <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                <span className="font-bold">{product.rating}</span>
                <span className="text-sm text-muted-foreground">({product.reviews} reviews)</span>
            </div>
            <Separator orientation="vertical" className="h-4" />
            <p className="text-sm text-muted-foreground">Sold by <span className="font-medium text-foreground">{product.seller}</span></p>
        </div>
      </div>
      
      <p className="text-base text-muted-foreground leading-relaxed">{product.description}</p>

      <div>
        <Label className="text-sm font-medium">Color</Label>
        <div className="flex flex-wrap gap-2 mt-2">
          {product.colors.map((color) => (
            <Button
              key={color}
              variant={selectedColor === color ? 'default' : 'outline'}
              onClick={() => setSelectedColor(color)}
              className="rounded-full"
            >
              {color}
            </Button>
          ))}
        </div>
      </div>

      <div>
        <Label className="text-sm font-medium">Size</Label>
        <div className="flex flex-wrap gap-2 mt-2">
          {product.sizes.map((size) => (
            <Button
              key={size}
              variant={selectedSize === size ? 'default' : 'outline'}
              onClick={() => setSelectedSize(size)}
              className="px-4"
            >
              {size}
            </Button>
          ))}
        </div>
      </div>

      <Card className="bg-card/80">
        <CardHeader>
            <CardTitle className="flex items-center gap-2">
                <TrendingUp className="text-primary"/>
                <span>Resell & Earn</span>
            </CardTitle>
            <CardDescription>Set your profit margin and share with customers.</CardDescription>
        </CardHeader>
        <CardContent className="grid md:grid-cols-2 gap-4 items-end">
            <div className="grid gap-2">
                <Label htmlFor="base-price">Base Price</Label>
                <Input id="base-price" value={`₹${product.price.toFixed(2)}`} readOnly className="font-bold text-lg" />
            </div>
             <div className="grid gap-2">
                <Label htmlFor="margin">Your Margin (₹)</Label>
                <Input
                id="margin"
                type="number"
                value={margin}
                onChange={(e) => setMargin(Math.max(0, Number(e.target.value)))}
                placeholder="e.g. 50"
                />
            </div>
        </CardContent>
        <CardFooter className="flex-col items-start gap-4">
            <Separator />
            <div className="flex justify-between items-center w-full">
                <p className="font-medium">Final Price for Customer</p>
                <p className="text-2xl font-bold text-primary">₹{finalPrice.toFixed(2)}</p>
            </div>
            <Button onClick={handleShare} size="lg" className="w-full bg-green-500 hover:bg-green-600 text-white" disabled={isPending}>
                {isPending ? <Loader2 className="animate-spin" /> : <Share2 />}
                <span>Share on WhatsApp</span>
            </Button>
        </CardFooter>
      </Card>

       <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>How Reselling Works</AlertTitle>
            <AlertDescription>
                Set your margin, share the product with the final price. When a customer orders, you get the margin as profit after delivery!
            </AlertDescription>
        </Alert>

      <div className="flex gap-4">
        <Button size="lg" className="flex-1" variant="outline" onClick={handleAddToCart}>
          <ShoppingCart />
          <span>Add to Cart</span>
        </Button>
         <Button size="lg" className="flex-1" onClick={handleBuyNow}>
          <Zap />
          <span>Buy Now</span>
        </Button>
      </div>
    </div>
  );
}
