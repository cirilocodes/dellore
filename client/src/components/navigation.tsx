import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { 
  Search, 
  Heart, 
  ShoppingCart, 
  User, 
  Menu,
  ChevronDown
} from "lucide-react";
import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export function Navigation() {
  const { user, isAuthenticated } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Fetch cart count
  const { data: cart } = useQuery({
    queryKey: ["/api/cart"],
    enabled: true,
  });
  
  const cartCount = (cart as any)?.items?.length || 0;

  return (
    <nav className="fixed top-0 w-full z-50 bg-white/95 backdrop-blur-sm border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link 
              href="/" 
              className="text-2xl font-display font-light tracking-wider text-black hover:text-gray-600 transition-colors duration-300" 
              data-testid="logo-home"
            >
              Dellore
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <DropdownMenu>
              <DropdownMenuTrigger className="text-black hover:text-gray-600 transition-colors text-sm font-medium tracking-wide flex items-center" data-testid="nav-women">
                WOMEN
                <ChevronDown className="w-3 h-3 ml-1" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-48">
                <DropdownMenuItem asChild>
                  <Link href="/collections?collection=women&filter=new" className="w-full">New Arrivals</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/collections?collection=women&filter=dresses" className="w-full">Dresses</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/collections?collection=women&filter=tops" className="w-full">Tops</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/collections?collection=women&filter=bottoms" className="w-full">Bottoms</Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger className="text-black hover:text-gray-600 transition-colors text-sm font-medium tracking-wide flex items-center" data-testid="nav-men">
                MEN
                <ChevronDown className="w-3 h-3 ml-1" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-48">
                <DropdownMenuItem asChild>
                  <Link href="/collections?collection=men&filter=new" className="w-full">New Arrivals</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/collections?collection=men&filter=shirts" className="w-full">Shirts</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/collections?collection=men&filter=pants" className="w-full">Trousers</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/collections?collection=men&filter=outerwear" className="w-full">Outerwear</Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Link 
              href="/collections" 
              className="text-black hover:text-gray-600 transition-colors text-sm font-medium tracking-wide" 
              data-testid="nav-collections"
            >
              COLLECTIONS
            </Link>
            
            <Link 
              href="/about" 
              className="text-black hover:text-gray-600 transition-colors text-sm font-medium tracking-wide" 
              data-testid="nav-about"
            >
              ABOUT
            </Link>
          </div>

          {/* Right Side Icons */}
          <div className="flex items-center space-x-4">
            <Button 
              variant="ghost" 
              size="sm" 
              className="hover:bg-gray-100 text-black"
              data-testid="button-search"
            >
              <Search className="w-5 h-5" />
            </Button>
            
            {isAuthenticated && (
              <Button 
                variant="ghost" 
                size="sm" 
                className="hover:bg-gray-100 text-black"
                data-testid="button-wishlist"
              >
                <Heart className="w-5 h-5" />
              </Button>
            )}
            
            <Button 
              variant="ghost" 
              size="sm" 
              className="hover:bg-gray-100 text-black relative"
              data-testid="button-cart"
              onClick={() => window.location.href = '/cart'}
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-black text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Button>
            
            {isAuthenticated ? (
              <Button 
                variant="ghost" 
                size="sm" 
                className="hover:bg-gray-100 text-black"
                data-testid="button-account"
                onClick={() => window.location.href = '/account'}
              >
                <User className="w-5 h-5" />
              </Button>
            ) : (
              <Button 
                variant="ghost" 
                size="sm" 
                className="hover:bg-gray-100 text-black"
                data-testid="button-login"
                onClick={() => window.location.href = '/login'}
              >
                <User className="w-5 h-5" />
              </Button>
            )}

            {/* Mobile Menu Button */}
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="md:hidden hover:bg-gray-100 text-black"
                  data-testid="button-mobile-menu"
                >
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80">
                <div className="flex flex-col space-y-6 mt-8">
                  <div className="space-y-4">
                    <Link 
                      href="/collections?collection=women" 
                      className="block text-lg font-medium text-black hover:text-gray-600"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      WOMEN
                    </Link>
                    <Link 
                      href="/collections?collection=men" 
                      className="block text-lg font-medium text-black hover:text-gray-600"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      MEN
                    </Link>
                    <Link 
                      href="/collections" 
                      className="block text-lg font-medium text-black hover:text-gray-600"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      COLLECTIONS
                    </Link>
                    <Link 
                      href="/about" 
                      className="block text-lg font-medium text-black hover:text-gray-600"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      ABOUT
                    </Link>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
}