'use client';

import Link from 'next/link';
import {
  Search,
  ShoppingCart,
  User,
  Menu,
  Sparkles,
  Shield,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from '@/components/ui/sheet';
import { useIsMobile } from '@/hooks/use-mobile';
import { categories } from '@/lib/data';

export default function Header() {
  const isMobile = useIsMobile();
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 max-w-screen-2xl items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold font-headline text-primary">
              Resellify
            </span>
          </Link>
          {!isMobile && (
             <nav className="flex items-center gap-4 text-sm">
                {categories.slice(0,4).map(category => (
                    <Link key={category.id} href="#" className="text-muted-foreground transition-colors hover:text-foreground">
                        {category.name}
                    </Link>
                ))}
             </nav>
          )}
        </div>

        <div className="flex flex-1 items-center justify-end gap-4">
          <div className="hidden w-full max-w-sm items-center lg:flex">
            <div className="relative w-full">
              <Input
                type="search"
                placeholder="Search products..."
                className="pl-10"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            </div>
          </div>
          <div className="flex items-center gap-2">
             {isMobile ? (
                 <Sheet>
                    <SheetTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <Menu />
                        <span className="sr-only">Toggle Menu</span>
                      </Button>
                    </SheetTrigger>
                    <SheetContent side="left">
                      <div className="flex flex-col gap-4 p-4">
                         <Link href="/" className="flex items-center gap-2 mb-4">
                            <Sparkles className="h-6 w-6 text-primary" />
                            <span className="text-xl font-bold font-headline text-primary">
                              Resellify
                            </span>
                          </Link>
                        <div className="relative w-full">
                           <Input
                            type="search"
                            placeholder="Search products..."
                            className="pl-10"
                          />
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        </div>
                        <nav className="flex flex-col gap-4 text-base mt-4">
                            {categories.map(category => (
                                <Link key={category.id} href="#" className="text-foreground transition-colors hover:text-primary">
                                    {category.name}
                                </Link>
                            ))}
                        </nav>
                         <div className="mt-4 flex flex-col gap-2">
                            <Link href="/signin">
                                <Button variant="outline" className="w-full">Sign In</Button>
                            </Link>
                             <Link href="/signup">
                                <Button className="w-full">Sign Up</Button>
                            </Link>
                        </div>
                      </div>
                    </SheetContent>
                  </Sheet>
             ): (
                <>
                    <Button variant="ghost" size="icon" asChild>
                      <Link href="/admin">
                        <Shield className="h-5 w-5" />
                        <span className="sr-only">Admin</span>
                      </Link>
                    </Button>
                    <Button variant="ghost" size="icon">
                        <ShoppingCart className="h-5 w-5" />
                        <span className="sr-only">Cart</span>
                    </Button>
                    <Button variant="ghost" size="icon" asChild>
                       <Link href="/signin">
                        <User className="h-5 w-5" />
                        <span className="sr-only">Profile</span>
                      </Link>
                    </Button>
                </>
             )}
          </div>
        </div>
      </div>
    </header>
  );
}
