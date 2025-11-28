'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { ProductImage } from '@/lib/types';
import {
  Dialog,
  DialogContent,
  DialogTrigger,
} from '@/components/ui/dialog';

type ProductImageGalleryProps = {
  images: ProductImage[];
  productName: string;
};

export default function ProductImageGallery({
  images,
  productName,
}: ProductImageGalleryProps) {
  const [selectedImage, setSelectedImage] = useState(images[0]);

  if (!images || images.length === 0) {
    return (
      <Card className="overflow-hidden rounded-xl shadow-lg">
        <div className="relative aspect-[3/4] w-full bg-muted flex items-center justify-center">
            <p className="text-muted-foreground">No image available</p>
        </div>
      </Card>
    );
  }

  return (
    <div className="grid gap-4">
      <Dialog>
        <DialogTrigger asChild>
          <Card className="overflow-hidden rounded-xl shadow-lg cursor-zoom-in">
            <div className="relative aspect-[3/4] w-full">
              <Image
                src={selectedImage.url}
                alt={`${productName} - view ${images.indexOf(selectedImage) + 1}`}
                fill
                className="object-cover transition-transform duration-300 hover:scale-105"
                data-ai-hint={selectedImage.hint}
              />
            </div>
          </Card>
        </DialogTrigger>
        <DialogContent className="max-w-4xl p-2">
            <div className="relative aspect-[3/4] w-full">
              <Image
                src={selectedImage.url}
                alt={`${productName} - view ${images.indexOf(selectedImage) + 1}`}
                fill
                className="object-contain"
                 data-ai-hint={selectedImage.hint}
              />
            </div>
        </DialogContent>
      </Dialog>
      {images.length > 1 && (
        <div className="grid grid-cols-5 gap-4">
          {images.map((image) => (
            <button
              key={image.id}
              onClick={() => setSelectedImage(image)}
              className={cn(
                'block rounded-lg overflow-hidden border-2 transition',
                selectedImage.id === image.id
                  ? 'border-primary ring-2 ring-primary/50'
                  : 'border-transparent hover:border-primary/50'
              )}
            >
              <div className="relative aspect-square w-full">
                <Image
                  src={image.url}
                  alt={`Thumbnail of ${productName}`}
                  fill
                  className="object-cover"
                  data-ai-hint={image.hint}
                />
              </div>
              <span className="sr-only">View image {images.indexOf(image) + 1}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
