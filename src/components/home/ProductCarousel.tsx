import ProductCard from '@/components/product/ProductCard';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import type { Product } from '@/lib/types';

type ProductCarouselProps = {
  title: string;
  products: Product[];
};

export default function ProductCarousel({ title, products }: ProductCarouselProps) {
  if (!products || products.length === 0) {
    return (
      <section className="mb-8 md:mb-12">
        <h2 className="text-2xl font-bold font-headline mb-4">{title}</h2>
        <p>No products to display.</p>
      </section>
    );
  }

  return (
    <section className="mb-8 md:mb-12">
      <Carousel
        opts={{
          align: 'start',
        }}
        className="w-full"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold font-headline">{title}</h2>
          <div className="flex items-center gap-2">
            <CarouselPrevious className="relative top-0 left-0 translate-y-0 hidden md:flex" />
            <CarouselNext className="relative top-0 right-0 translate-y-0 hidden md:flex" />
          </div>
        </div>
        <CarouselContent className="-ml-4">
          {products.map((product) => (
            <CarouselItem
              key={product.id}
              className="pl-4 basis-1/2 md:basis-1/3 lg:basis-1/4"
            >
              <ProductCard product={product} />
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </section>
  );
}
