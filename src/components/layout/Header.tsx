'use client';

import Link from 'next/link';
import {
  Search,
  ShoppingCart,
  User,
  Menu,
  Sparkles,
  Shield,
  LogOut,
  Heart,
  Package,
  Home,
  Users,
  LineChart,
  ShoppingBag,
  ArrowLeft,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from '@/components/ui/sheet';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useIsMobile } from '@/hooks/use-mobile';
import { useUser, useCollection } from '@/firebase';
import { useDoc } from '@/firebase/firestore/use-doc';
import { useMemo, useState, useEffect } from 'react';
import { useCart } from '@/context/CartContext';
import { Badge } from '../ui/badge';
import { useRouter, useSearchParams } from 'next/navigation';
import type { Category } from '@/lib/types';
import { useWishlist } from '@/context/WishlistContext';

type UserProfile = {
  id: string;
  role: 'admin' | 'user';
  displayName: string;
};

export default function Header() {
  const isMobile = useIsMobile();
  const { user, loading } = useUser();
  const { cart } = useCart();
  const { wishlist } = useWishlist();
  const [isClient, setIsClient] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const { data: categories } = useCollection<Category>('categories');

  useEffect(() => {
    setIsClient(true);
  }, []);
  
  const cartItemCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const userDocRefPath = useMemo(() => {
    if (!user?.uid) return '';
    return `users/${user.uid}`;
  }, [user?.uid]);

  const { data: userProfile } = useDoc<UserProfile>(userDocRefPath);

  const isAdmin = userProfile?.role === 'admin';

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (searchQuery.trim() === '') {
      router.push('/products');
    } else {
      router.push(`/products?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const getInitials = (name?: string | null) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('');
  };

  if (isAdmin) {
    return (
       <header className="sticky top-0 z-50 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6">
        <nav className="hidden flex-col gap-6 text-lg font-medium md:flex md:flex-row md:items-center md:gap-5 md:text-sm lg:gap-6">
           <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => router.push('/')}
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="sr-only">Back to Storefront</span>
            </Button>
          <Link
            href="/admin"
            className="flex items-center gap-2 text-lg font-semibold md:text-base"
          >
            <Sparkles className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold font-headline text-primary">Zyntraa Admin</span>
          </Link>
          <Link
            href="/admin"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            Dashboard
          </Link>
        </nav>
        <Sheet>
          <SheetTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="shrink-0 md:hidden"
            >
              <Menu className="h-5 w-5" />
              <span className="sr-only">Toggle navigation menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left">
            <nav className="grid gap-6 text-lg font-medium">
              <Link
                href="#"
                className="flex items-center gap-2 text-lg font-semibold"
              >
                <Sparkles className="h-6 w-6 text-primary" />
                <span className="text-xl font-bold font-headline text-primary">Zyntraa Admin</span>
              </Link>
              <Link href="/admin" className="hover:text-foreground">
                Dashboard
              </Link>
              <Link
                href="/admin/orders"
                className="text-muted-foreground hover:text-foreground"
              >
                Orders
              </Link>
              <Link
                href="/admin/products"
                className="text-muted-foreground hover:text-foreground"
              >
                Products
              </Link>
            </nav>
          </SheetContent>
        </Sheet>
        <div className="flex w-full items-center gap-4 md:ml-auto md:gap-2 lg:gap-4">
          <div className="ml-auto flex-1 sm:flex-initial">
             <form onSubmit={handleSearch} className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search products..."
                className="pl-8 sm:w-[300px] md:w-[200px] lg:w-[300px]"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </form>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary" size="icon" className="rounded-full">
                 <Avatar className="h-8 w-8">
                    <AvatarImage src={user?.photoURL || ''} alt={user?.displayName || 'Admin'} />
                    <AvatarFallback>{getInitials(user?.displayName)}</AvatarFallback>
                  </Avatar>
                <span className="sr-only">Toggle user menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>Settings</DropdownMenuItem>
              <DropdownMenuItem>Support</DropdownMenuItem>
              <DropdownMenuSeparator />
               <DropdownMenuItem asChild>
                 <Link href="/signout">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Sign out</span>
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
    )
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 max-w-screen-2xl items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold font-headline text-primary">
              Zyntraa
            </span>
          </Link>
          {!isMobile && (
             <nav className="flex items-center gap-4 text-sm">
                <Link href="/products" className="text-muted-foreground transition-colors hover:text-foreground font-semibold">
                    All Products
                </Link>
                {categories.slice(0,4).map(category => (
                    <Link key={category.id} href={`/products?category=${category.name}`} className="text-muted-foreground transition-colors hover:text-foreground">
                        {category.name}
                    </Link>
                ))}
             </nav>
          )}
        </div>

        <div className="flex flex-1 items-center justify-end gap-4">
          <div className="hidden w-full max-w-sm items-center lg:flex">
            <form onSubmit={handleSearch} className="relative w-full">
              <Input
                type="search"
                placeholder="Search products..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            </form>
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
                              Zyntraa
                            </span>
                          </Link>
                        <form onSubmit={handleSearch} className="relative w-full">
                           <Input
                            type="search"
                            placeholder="Search products..."
                            className="pl-10"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                          />
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        </form>
                        <nav className="flex flex-col gap-4 text-base mt-4">
                            <Link href="/products" className="font-semibold transition-colors hover:text-primary">
                                All Products
                            </Link>
                            {categories.map(category => (
                                <Link key={category.id} href={`/products?category=${category.name}`} className="text-foreground transition-colors hover:text-primary">
                                    {category.name}
                                </Link>
                            ))}
                        </nav>
                         <div className="mt-4 flex flex-col gap-2">
                            {user ? (
                              <Link href="/signout">
                                <Button variant="outline" className="w-full">Sign Out</Button>
                              </Link>
                            ) : (
                              <>
                                <Link href="/signin">
                                    <Button variant="outline" className="w-full">Sign In</Button>
                                </Link>
                                 <Link href="/signup">
                                    <Button className="w-full">Sign Up</Button>
                                </Link>
                              </>
                            )}
                        </div>
                      </div>
                    </SheetContent>
                  </Sheet>
             ): (
                <>
                    <Button variant="ghost" size="icon" asChild>
                      <Link href="/wishlist" className="relative">
                        <Heart className="h-5 w-5" />
                        {isClient && wishlist.length > 0 && (
                           <Badge variant="destructive" className="absolute -top-2 -right-2 h-5 w-5 justify-center rounded-full p-0 text-xs">
                            {wishlist.length}
                          </Badge>
                        )}
                        <span className="sr-only">Wishlist</span>
                      </Link>
                    </Button>
                    <Button variant="ghost" size="icon" asChild>
                      <Link href="/cart" className="relative">
                        <ShoppingCart className="h-5 w-5" />
                        {isClient && cartItemCount > 0 && (
                           <Badge variant="destructive" className="absolute -top-2 -right-2 h-5 w-5 justify-center rounded-full p-0 text-xs">
                            {cartItemCount}
                          </Badge>
                        )}
                        <span className="sr-only">Cart</span>
                      </Link>
                    </Button>
                    {loading ? null : user ? (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                            <Avatar className="h-8 w-8">
                              <AvatarImage src={user.photoURL || ''} alt={user.displayName || 'User'} />
                              <AvatarFallback>{getInitials(user.displayName)}</AvatarFallback>
                            </Avatar>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-56" align="end" forceMount>
                          <DropdownMenuLabel className="font-normal">
                            <div className="flex flex-col space-y-1">
                              <p className="text-sm font-medium leading-none">{user.displayName}</p>
                              <p className="text-xs leading-none text-muted-foreground">
                                {user.email}
                              </p>
                            </div>
                          </DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem asChild>
                             <Link href="/orders">
                              <ShoppingBag className="mr-2 h-4 w-4" />
                              <span>My Orders</span>
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                             <Link href="/wishlist">
                              <Heart className="mr-2 h-4 w-4" />
                              <span>Wishlist</span>
                            </Link>
                          </DropdownMenuItem>
                           <DropdownMenuItem asChild>
                             <Link href="/admin">
                              <Shield className="mr-2 h-4 w-4" />
                              <span>Admin Panel</span>
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem asChild>
                             <Link href="/signout">
                              <LogOut className="mr-2 h-4 w-4" />
                              <span>Sign out</span>
                            </Link>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    ) : (
                      <Button variant="ghost" size="icon" asChild>
                        <Link href="/signin">
                          <User className="h-5 w-5" />
                          <span className="sr-only">Profile</span>
                        </Link>
                      </Button>
                    )}
                </>
             )}
          </div>
        </div>
      </div>
    </header>
  );
}
