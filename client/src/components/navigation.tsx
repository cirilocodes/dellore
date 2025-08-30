import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useTheme } from "@/components/theme-provider";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { 
  Search, 
  Heart, 
  ShoppingCart, 
  User, 
  Menu, 
  Sun, 
  Moon,
  Settings,
  LogOut
} from "lucide-react";
import { useState } from "react";

interface Product {
  id: string;
  name: string;
  slug: string;
  basePrice: string;
  imageUrls: string[] | null;
}

export function Navigation() {
  const { theme, toggleTheme } = useTheme();
  const { user, isAuthenticated } = useAuth();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Fetch real cart and wishlist counts
  const { data: cart } = useQuery({
    queryKey: ["/api/cart"],
    enabled: true,
  });
  
  const { data: wishlist } = useQuery({
    queryKey: ["/api/wishlist"],
    enabled: !!user,
  });

  // Get all products for search
  const { data: allProducts } = useQuery<Product[]>({
    queryKey: ["/api/products"],
    enabled: searchOpen,
  });
  
  const cartCount = (cart as any)?.items?.length || 0;
  const wishlistCount = (wishlist as any)?.length || 0;

  const filteredProducts = allProducts?.filter(product => 
    product.name.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link href="/" className="text-2xl font-display font-semibold tracking-wide" data-testid="logo-home">
              Dellore
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-8">
              <Link href="/collections/men" className="text-foreground hover:text-accent transition-colors px-3 py-2 text-sm font-medium" data-testid="nav-men">
                Men Collection
              </Link>
              <Link href="/collections/women" className="text-foreground hover:text-accent transition-colors px-3 py-2 text-sm font-medium" data-testid="nav-women">
                Women Collections
              </Link>
              <Link href="/collections/new-in" className="text-muted-foreground hover:text-accent transition-colors px-3 py-2 text-sm font-medium" data-testid="nav-new-in">
                New In
              </Link>
              <Link href="/collections/essentials" className="text-muted-foreground hover:text-accent transition-colors px-3 py-2 text-sm font-medium" data-testid="nav-essentials">
                Essentials
              </Link>
              <Link href="/collections/signature" className="text-muted-foreground hover:text-accent transition-colors px-3 py-2 text-sm font-medium" data-testid="nav-signature">
                Signature
              </Link>
            </div>
          </div>

          {/* Right side actions */}
          <div className="flex items-center space-x-4">
            {/* Search */}
            <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
              <DialogTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon"
                  data-testid="button-search"
                  className="text-muted-foreground hover:text-accent"
                >
                  <Search className="w-5 h-5" />
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px] p-0">
                <Command className="rounded-lg border shadow-md">
                  <CommandInput 
                    placeholder="Search products..." 
                    value={searchQuery}
                    onValueChange={setSearchQuery}
                  />
                  <CommandList>
                    <CommandEmpty>No products found.</CommandEmpty>
                    <CommandGroup heading="Products">
                      {filteredProducts.slice(0, 8).map((product) => (
                        <CommandItem
                          key={product.id}
                          onSelect={() => {
                            setSearchOpen(false);
                            window.location.href = `/collections/${product.slug}`;
                          }}
                          className="flex items-center gap-3 p-3"
                        >
                          <img 
                            src={product.imageUrls?.[0] || "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100"}
                            alt={product.name}
                            className="w-12 h-12 object-cover rounded"
                          />
                          <div className="flex-1">
                            <div className="font-medium">{product.name}</div>
                            <div className="text-sm text-muted-foreground">
                              GHS {parseFloat(product.basePrice).toLocaleString()}
                            </div>
                          </div>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </DialogContent>
            </Dialog>

            {/* Theme Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              data-testid="button-theme-toggle"
              className="text-muted-foreground hover:text-accent"
            >
              {theme === "dark" ? (
                <Sun className="w-5 h-5" />
              ) : (
                <Moon className="w-5 h-5" />
              )}
            </Button>

            {isAuthenticated && (
              <>
                {/* Wishlist */}
                <Button 
                  variant="ghost" 
                  size="icon"
                  data-testid="button-wishlist"
                  className="text-muted-foreground hover:text-accent relative"
                  asChild
                >
                  <Link href="/wishlist">
                    <Heart className="w-5 h-5" />
                    {wishlistCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-accent text-accent-foreground text-xs rounded-full w-4 h-4 flex items-center justify-center" data-testid="text-wishlist-count">
                        {wishlistCount}
                      </span>
                    )}
                  </Link>
                </Button>

                {/* Cart */}
                <Button 
                  variant="ghost" 
                  size="icon"
                  data-testid="button-cart"
                  className="text-muted-foreground hover:text-accent relative"
                  asChild
                >
                  <Link href="/cart">
                    <ShoppingCart className="w-5 h-5" />
                    {cartCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-accent text-accent-foreground text-xs rounded-full w-4 h-4 flex items-center justify-center" data-testid="text-cart-count">
                        {cartCount}
                      </span>
                    )}
                  </Link>
                </Button>
              </>
            )}

            {/* User Menu */}
            {isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center space-x-2" data-testid="button-user-menu">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={user?.profileImageUrl || undefined} alt={user?.firstName || "User"} />
                      <AvatarFallback>
                        {user?.firstName?.[0] || user?.email?.[0]?.toUpperCase() || "U"}
                      </AvatarFallback>
                    </Avatar>
                    <span className="hidden sm:block text-sm" data-testid="text-user-name">
                      {user?.firstName || user?.email?.split('@')[0] || "Account"}
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuItem asChild>
                    <Link href="/account" className="flex items-center" data-testid="link-account">
                      <User className="mr-2 h-4 w-4" />
                      Account
                    </Link>
                  </DropdownMenuItem>
                  {user?.role === 'admin' && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <Link href="/admin" className="flex items-center" data-testid="link-admin">
                          <Settings className="mr-2 h-4 w-4" />
                          Admin Dashboard
                        </Link>
                      </DropdownMenuItem>
                    </>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <button 
                      onClick={() => {
                        fetch('/api/logout', { method: 'POST' })
                          .then(() => window.location.href = '/')
                          .catch(() => window.location.href = '/');
                      }}
                      className="flex items-center w-full text-left"
                      data-testid="button-logout"
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      Sign Out
                    </button>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button asChild data-testid="button-login">
                <Link href="/auth">Sign In</Link>
              </Button>
            )}

            {/* Mobile menu button */}
            <Sheet>
              <SheetTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="md:hidden"
                  data-testid="button-mobile-menu"
                >
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px] sm:w-[400px]">
                <nav className="flex flex-col space-y-4 mt-8">
                  <Link href="/collections/men" className="text-lg font-medium" data-testid="mobile-nav-men">
                    Men Collection
                  </Link>
                  <Link href="/collections/women" className="text-lg font-medium" data-testid="mobile-nav-women">
                    Women Collections
                  </Link>
                  <Link href="/collections/new-in" className="text-lg font-medium" data-testid="mobile-nav-new-in">
                    New In
                  </Link>
                  <Link href="/collections/essentials" className="text-lg font-medium" data-testid="mobile-nav-essentials">
                    Essentials
                  </Link>
                  <Link href="/collections/signature" className="text-lg font-medium" data-testid="mobile-nav-signature">
                    Signature
                  </Link>
                  
                  {isAuthenticated && (
                    <>
                      <div className="border-t pt-4 mt-4">
                        <Link href="/wishlist" className="text-lg font-medium flex items-center" data-testid="mobile-nav-wishlist">
                          <Heart className="w-5 h-5 mr-2" />
                          Wishlist
                          {wishlistCount > 0 && (
                            <span className="ml-2 bg-accent text-accent-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center">
                              {wishlistCount}
                            </span>
                          )}
                        </Link>
                        <Link href="/cart" className="text-lg font-medium flex items-center mt-3" data-testid="mobile-nav-cart">
                          <ShoppingCart className="w-5 h-5 mr-2" />
                          Cart
                          {cartCount > 0 && (
                            <span className="ml-2 bg-accent text-accent-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center">
                              {cartCount}
                            </span>
                          )}
                        </Link>
                      </div>
                    </>
                  )}
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
}
