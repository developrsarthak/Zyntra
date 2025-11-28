'use client';

import Link from 'next/link';
import { Card } from '@/components/ui/card';
import type { Category } from '@/lib/types';
import { useCollection } from '@/firebase';
import { iconMap } from '@/lib/icons';
import { Loader2 } from 'lucide-react';
import { Skeleton } from '../ui/skeleton';
import React from 'react';

export default function CategoryGrid() {
  const { data: categories, loading } = useCollection<Category>('categories');

  if (loading) {
    return (
        <section className="mb-8 md:mb-12">
            <h2 className="text-2xl font-bold font-headline mb-4">Categories</h2>
            <div className="grid grid-cols-4 md:grid-cols-8 gap-3 md:gap-4">
                {[...Array(8)].map((_, i) => (
                    <Skeleton key={i} className="aspect-square rounded-xl" />
                ))}
            </div>
      </section>
    )
  }

  return (
    <section className="mb-8 md:mb-12">
      <h2 className="text-2xl font-bold font-headline mb-4">Categories</h2>
      <div className="grid grid-cols-4 md:grid-cols-8 gap-3 md:gap-4">
        {categories.map((category) => {
           const Icon = iconMap[category.icon] || Loader2;
           return (
             <Link href="#" key={category.id} className="group">
                <Card className="flex flex-col items-center justify-center p-4 aspect-square rounded-xl shadow-sm transition-all duration-300 hover:shadow-primary/20 hover:shadow-lg hover:-translate-y-1">
                  <Icon className="h-8 w-8 text-primary transition-transform group-hover:scale-110" />
                  <span className="mt-2 text-center text-xs md:text-sm font-medium text-muted-foreground group-hover:text-foreground">
                    {category.name}
                  </span>
                </Card>
              </Link>
           );
        })}
      </div>
    </section>
  );
}
