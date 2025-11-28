'use client';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Slider } from '@/components/ui/slider';
import { useCollection } from '@/firebase';
import type { Category } from '@/lib/types';
import { X } from 'lucide-react';
import React, { useMemo } from 'react';

type FilterSidebarProps = {
  filters: {
    categories: string[];
    sizes: string[];
    colors: string[];
    priceRange: [number, number];
  };
  onFilterChange: (key: keyof typeof filters, value: any) => void;
  onClearFilters: () => void;
};

const ALL_SIZES = ['S', 'M', 'L', 'XL'];
const ALL_COLORS = ['Black', 'White', 'Blue', 'Red', 'Green'];

export default function FilterSidebar({
  filters,
  onFilterChange,
  onClearFilters,
}: FilterSidebarProps) {
  const { data: categories, loading: categoriesLoading } = useCollection<Category>('categories');

  const handleCheckedChange = (
    key: 'categories' | 'sizes' | 'colors',
    value: string
  ) => {
    const currentValues = filters[key] || [];
    const newValues = currentValues.includes(value)
      ? currentValues.filter((v) => v !== value)
      : [...currentValues, value];
    onFilterChange(key, newValues);
  };

  const hasActiveFilters = useMemo(() => {
    return (
      filters.categories.length > 0 ||
      filters.sizes.length > 0 ||
      filters.colors.length > 0 ||
      filters.priceRange[0] !== 0 ||
      filters.priceRange[1] !== 5000
    );
  }, [filters]);

  return (
    <aside className="w-full lg:w-64 lg:sticky top-20 h-fit">
      <div className="p-4 rounded-lg border bg-card text-card-foreground shadow-sm">
        <div className="flex items-center justify-between pb-4">
          <h3 className="font-semibold">Filters</h3>
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={onClearFilters}>
              <X className="mr-2 h-4 w-4" />
              Clear
            </Button>
          )}
        </div>
        <Separator />
        <ScrollArea className="h-full max-h-[calc(100vh-12rem)]">
        <Accordion type="multiple" defaultValue={['categories', 'price']}>
          {/* Categories Filter */}
          <AccordionItem value="categories">
            <AccordionTrigger>Categories</AccordionTrigger>
            <AccordionContent>
              <div className="space-y-2">
                {categoriesLoading ? (
                  <p>Loading...</p>
                ) : (
                  categories.map((category) => (
                    <div key={category.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`cat-${category.name}`}
                        checked={filters.categories.includes(category.name)}
                        onCheckedChange={() => handleCheckedChange('categories', category.name)}
                      />
                      <Label htmlFor={`cat-${category.name}`} className="font-normal">
                        {category.name}
                      </Label>
                    </div>
                  ))
                )}
              </div>
            </AccordionContent>
          </AccordionItem>
          {/* Price Range Filter */}
          <AccordionItem value="price">
            <AccordionTrigger>Price</AccordionTrigger>
            <AccordionContent>
              <div className="space-y-4">
                 <Slider
                  min={0}
                  max={5000}
                  step={100}
                  value={filters.priceRange}
                  onValueChange={(value) => onFilterChange('priceRange', value)}
                />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>₹{filters.priceRange[0]}</span>
                  <span>₹{filters.priceRange[1]}</span>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
          {/* Sizes Filter */}
          <AccordionItem value="sizes">
            <AccordionTrigger>Sizes</AccordionTrigger>
            <AccordionContent>
              <div className="space-y-2">
                {ALL_SIZES.map((size) => (
                  <div key={size} className="flex items-center space-x-2">
                    <Checkbox
                      id={`size-${size}`}
                      checked={filters.sizes.includes(size)}
                      onCheckedChange={() => handleCheckedChange('sizes', size)}
                    />
                    <Label htmlFor={`size-${size}`} className="font-normal">{size}</Label>
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
          {/* Colors Filter */}
          <AccordionItem value="colors">
            <AccordionTrigger>Colors</AccordionTrigger>
            <AccordionContent>
              <div className="space-y-2">
                {ALL_COLORS.map((color) => (
                  <div key={color} className="flex items-center space-x-2">
                    <Checkbox
                      id={`color-${color}`}
                      checked={filters.colors.includes(color)}
                      onCheckedChange={() => handleCheckedChange('colors', color)}
                    />
                    <Label htmlFor={`color-${color}`} className="font-normal">{color}</Label>
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
        </ScrollArea>
      </div>
    </aside>
  );
}
