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
  LogOut,
  ChevronDown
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
    <nav className="sticky top-0 z-50 border-b border-dellore-champagne-gold/20 bg-background/95 backdrop-blur-xl shadow-lg shadow-dellore-warm-taupe/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Dellore SVG Logo */}
          <div className="flex-shrink-0">
            <Link href="/" className="flex items-center space-x-3 group" data-testid="logo-home">
              <img 
                src="/logo-mark.svg" 
                alt="Dellore" 
                className="h-7 w-auto transition-all duration-300 group-hover:scale-105"
                style={{ 
                  filter: 'brightness(0) saturate(100%) invert(60%) sepia(28%) saturate(560%) hue-rotate(12deg) brightness(89%) contrast(85%)',
                  transition: 'filter 0.3s ease'
                }}
              />
              <span className="text-xl font-display font-light tracking-wider text-foreground group-hover:text-dellore-warm-taupe transition-colors duration-300">
                Dellore
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-8">
              {/* For Her Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger className="text-foreground hover:text-accent transition-colors px-3 py-2 text-sm font-medium flex items-center" data-testid="nav-for-her">
                  FOR HER
                  <ChevronDown className="w-3 h-3 ml-1" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-48">
                  <DropdownMenuItem asChild>
                    <Link href="/collections?collection=for-her&filter=new-arrivals" className="w-full">New Arrivals</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/collections?collection=for-her&filter=featured" className="w-full">Most Loved</Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="font-medium text-muted-foreground cursor-default">Clothing</DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/collections?collection=for-her&category=clothing&subcategory=casual" className="w-full pl-4">Casual</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/collections?collection=for-her&category=clothing&subcategory=evening" className="w-full pl-4">Evening</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/collections?collection=for-her&category=clothing&subcategory=formal" className="w-full pl-4">Formal</Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="font-medium text-muted-foreground cursor-default">Bags</DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/collections/for-her/bags/casual" className="w-full pl-4">Casual</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/collections/for-her/bags/formal" className="w-full pl-4">Formal</Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="font-medium text-muted-foreground cursor-default">Shoes</DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/collections/for-her/shoes/heels" className="w-full pl-4">Heels</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/collections/for-her/shoes/flats" className="w-full pl-4">Flats</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/collections/for-her/shoes/slippers" className="w-full pl-4">Slippers</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/collections/for-her/shoes/sneakers" className="w-full pl-4">Sneakers</Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="font-medium text-muted-foreground cursor-default">Jewelry</DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/collections/for-her/jewelry/set" className="w-full pl-4">Set</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/collections/for-her/jewelry/earring" className="w-full pl-4">Earring</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/collections/for-her/jewelry/necklace" className="w-full pl-4">Necklace</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/collections/for-her/jewelry/bracelet" className="w-full pl-4">Bracelet</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/collections/for-her/jewelry/ring" className="w-full pl-4">Ring</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/collections/for-her/jewelry/anklet" className="w-full pl-4">Anklet</Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* For Him Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger className="text-foreground hover:text-accent transition-colors px-3 py-2 text-sm font-medium flex items-center" data-testid="nav-for-him">
                  FOR HIM
                  <ChevronDown className="w-3 h-3 ml-1" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-48">
                  <DropdownMenuItem asChild>
                    <Link href="/collections?collection=for-him&filter=new-arrivals" className="w-full">New Arrivals</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/collections?collection=for-him&filter=featured" className="w-full">Most Loved</Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="font-medium text-muted-foreground cursor-default">Clothing</DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/collections/for-him/clothing/casual" className="w-full pl-4">Casual</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/collections/for-him/clothing/formal" className="w-full pl-4">Formal</Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="font-medium text-muted-foreground cursor-default">Bags</DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/collections/for-him/bags/casual" className="w-full pl-4">Casual</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/collections/for-him/bags/formal" className="w-full pl-4">Formal</Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="font-medium text-muted-foreground cursor-default">Shoes</DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/collections/for-him/shoes/sneakers" className="w-full pl-4">Sneakers</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/collections/for-him/shoes/slippers" className="w-full pl-4">Slippers</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/collections/for-him/shoes/formal" className="w-full pl-4">Formal</Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="font-medium text-muted-foreground cursor-default">Jewelry</DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/collections/for-him/jewelry/necklaces" className="w-full pl-4">Necklaces</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/collections/for-him/jewelry/bracelets" className="w-full pl-4">Bracelets</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/collections/for-him/jewelry/rings" className="w-full pl-4">Rings</Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* For All Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger className="text-foreground hover:text-accent transition-colors px-3 py-2 text-sm font-medium flex items-center" data-testid="nav-for-all">
                  FOR ALL
                  <ChevronDown className="w-3 h-3 ml-1" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-48">
                  <DropdownMenuItem asChild>
                    <Link href="/collections?collection=for-all&filter=new-arrivals" className="w-full">New Arrivals</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/collections?collection=for-all&filter=featured" className="w-full">Most Loved</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/collections/for-all/clothing" className="w-full">Clothing</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/collections/for-all/bags" className="w-full">Bags</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/collections/for-all/shoes" className="w-full">Shoes</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/collections/for-all/jewelry" className="w-full">Jewelry</Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Signature Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger className="text-muted-foreground hover:text-accent transition-colors px-3 py-2 text-sm font-medium flex items-center" data-testid="nav-signature">
                  SIGNATURE
                  <ChevronDown className="w-3 h-3 ml-1" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-48">
                  <DropdownMenuItem asChild>
                    <Link href="/collections/signature/capsule-collections" className="w-full">Capsule Collections</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/collections/signature/designer-picks" className="w-full">Designer Picks</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/collections/signature/seasonal-highlights" className="w-full">Seasonal Highlights</Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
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
                  {/* For Her Mobile */}
                  <div className="space-y-2">
                    <div className="text-lg font-semibold" data-testid="mobile-nav-for-her">FOR HER</div>
                    <div className="pl-4 space-y-2">
                      <Link href="/collections/for-her/new-arrivals" className="block text-sm">New Arrivals</Link>
                      <Link href="/collections/for-her/most-loved" className="block text-sm">Most Loved</Link>
                      <div className="text-sm font-medium text-muted-foreground mt-2">Clothing</div>
                      <Link href="/collections/for-her/clothing/casual" className="block text-xs pl-2">Casual</Link>
                      <Link href="/collections/for-her/clothing/evening" className="block text-xs pl-2">Evening</Link>
                      <Link href="/collections/for-her/clothing/formal" className="block text-xs pl-2">Formal</Link>
                      <div className="text-sm font-medium text-muted-foreground mt-2">Bags</div>
                      <Link href="/collections/for-her/bags/casual" className="block text-xs pl-2">Casual</Link>
                      <Link href="/collections/for-her/bags/formal" className="block text-xs pl-2">Formal</Link>
                      <div className="text-sm font-medium text-muted-foreground mt-2">Shoes</div>
                      <Link href="/collections/for-her/shoes/heels" className="block text-xs pl-2">Heels</Link>
                      <Link href="/collections/for-her/shoes/flats" className="block text-xs pl-2">Flats</Link>
                      <Link href="/collections/for-her/shoes/slippers" className="block text-xs pl-2">Slippers</Link>
                      <Link href="/collections/for-her/shoes/sneakers" className="block text-xs pl-2">Sneakers</Link>
                      <div className="text-sm font-medium text-muted-foreground mt-2">Jewelry</div>
                      <Link href="/collections/for-her/jewelry/set" className="block text-xs pl-2">Set</Link>
                      <Link href="/collections/for-her/jewelry/earring" className="block text-xs pl-2">Earring</Link>
                      <Link href="/collections/for-her/jewelry/necklace" className="block text-xs pl-2">Necklace</Link>
                      <Link href="/collections/for-her/jewelry/bracelet" className="block text-xs pl-2">Bracelet</Link>
                      <Link href="/collections/for-her/jewelry/ring" className="block text-xs pl-2">Ring</Link>
                      <Link href="/collections/for-her/jewelry/anklet" className="block text-xs pl-2">Anklet</Link>
                    </div>
                  </div>

                  <div className="border-t pt-4" />

                  {/* For Him Mobile */}
                  <div className="space-y-2">
                    <div className="text-lg font-semibold" data-testid="mobile-nav-for-him">FOR HIM</div>
                    <div className="pl-4 space-y-2">
                      <Link href="/collections/for-him/new-arrivals" className="block text-sm">New Arrivals</Link>
                      <Link href="/collections/for-him/most-loved" className="block text-sm">Most Loved</Link>
                      <div className="text-sm font-medium text-muted-foreground mt-2">Clothing</div>
                      <Link href="/collections/for-him/clothing/casual" className="block text-xs pl-2">Casual</Link>
                      <Link href="/collections/for-him/clothing/formal" className="block text-xs pl-2">Formal</Link>
                      <div className="text-sm font-medium text-muted-foreground mt-2">Bags</div>
                      <Link href="/collections/for-him/bags/casual" className="block text-xs pl-2">Casual</Link>
                      <Link href="/collections/for-him/bags/formal" className="block text-xs pl-2">Formal</Link>
                      <div className="text-sm font-medium text-muted-foreground mt-2">Shoes</div>
                      <Link href="/collections/for-him/shoes/sneakers" className="block text-xs pl-2">Sneakers</Link>
                      <Link href="/collections/for-him/shoes/slippers" className="block text-xs pl-2">Slippers</Link>
                      <Link href="/collections/for-him/shoes/formal" className="block text-xs pl-2">Formal</Link>
                      <div className="text-sm font-medium text-muted-foreground mt-2">Jewelry</div>
                      <Link href="/collections/for-him/jewelry/necklaces" className="block text-xs pl-2">Necklaces</Link>
                      <Link href="/collections/for-him/jewelry/bracelets" className="block text-xs pl-2">Bracelets</Link>
                      <Link href="/collections/for-him/jewelry/rings" className="block text-xs pl-2">Rings</Link>
                    </div>
                  </div>

                  <div className="border-t pt-4" />

                  {/* For All Mobile */}
                  <div className="space-y-2">
                    <div className="text-lg font-semibold" data-testid="mobile-nav-for-all">FOR ALL</div>
                    <div className="pl-4 space-y-2">
                      <Link href="/collections/for-all/new-arrivals" className="block text-sm">New Arrivals</Link>
                      <Link href="/collections/for-all/most-loved" className="block text-sm">Most Loved</Link>
                      <Link href="/collections/for-all/clothing" className="block text-sm">Clothing</Link>
                      <Link href="/collections/for-all/bags" className="block text-sm">Bags</Link>
                      <Link href="/collections/for-all/shoes" className="block text-sm">Shoes</Link>
                      <Link href="/collections/for-all/jewelry" className="block text-sm">Jewelry</Link>
                    </div>
                  </div>

                  <div className="border-t pt-4" />

                  {/* Signature Mobile */}
                  <div className="space-y-2">
                    <div className="text-lg font-semibold" data-testid="mobile-nav-signature">SIGNATURE</div>
                    <div className="pl-4 space-y-2">
                      <Link href="/collections/signature/capsule-collections" className="block text-sm">Capsule Collections</Link>
                      <Link href="/collections/signature/designer-picks" className="block text-sm">Designer Picks</Link>
                      <Link href="/collections/signature/seasonal-highlights" className="block text-sm">Seasonal Highlights</Link>
                    </div>
                  </div>
                  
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
