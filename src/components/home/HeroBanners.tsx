'use client';

import Image from 'next/image';
import { Card } from '@/components/ui/card';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import type { Banner } from '@/lib/types';

type HeroBannersProps = {
  banners: Banner[];
};

export default function HeroBanners({ banners }: HeroBannersProps) {
  return (
    <section className="mb-8 md:mb-12">
      <Carousel
        className="w-full"
        opts={{
          loop: true,
        }}
      >
        <CarouselContent>
          {banners.map((banner) => (
            <CarouselItem key={banner.id}>
              <Card className="overflow-hidden rounded-xl shadow-lg">
                <div className="relative aspect-[3/1] w-full">
                  <Image
                    src={banner.imageUrl}
                    alt={banner.title}
                    fill
                    className="object-cover"
                    data-ai-hint={banner.imageHint}
                    priority={true}
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent p-8 md:p-12 flex flex-col justify-center">
                    <h2 className="text-2xl md:text-4xl lg:text-5xl font-bold font-headline text-white max-w-md">
                      {banner.title}
                    </h2>
                    <p className="mt-2 text-sm md:text-base text-white/90 max-w-md">
                      {banner.description}
                    </p>
                  </div>
                </div>
              </Card>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="left-4 hidden md:flex" />
        <CarouselNext className="right-4 hidden md:flex" />
      </Carousel>
    </section>
  );
}
