import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Search, 
  Heart, 
  ShoppingCart, 
  User, 
  Menu,
  ChevronDown,
  MapPin,
  Truck,
  Tag,
  Gift,
  Star
} from "lucide-react";
import { useState, useEffect } from "react";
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
  const [scrolled, setScrolled] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  
  // Fetch cart count
  const { data: cart } = useQuery({
    queryKey: ["/api/cart"],
    enabled: true,
  });
  
  const cartCount = (cart as any)?.items?.length || 0;

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({
        x: (e.clientX - window.innerWidth / 2) / 100,
        y: (e.clientY - window.innerHeight / 2) / 100,
      });
    };

    window.addEventListener('scroll', handleScroll);
    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <nav className={`fixed top-0 w-full z-50 transition-all duration-500 ${
      scrolled 
        ? 'bg-black/95 backdrop-blur-md border-b border-white/10' 
        : 'bg-gradient-to-r from-black/20 via-black/10 to-black/20 backdrop-blur-sm'
    }`}>
      {/* Dynamic Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className="absolute w-32 h-32 opacity-5"
            style={{
              background: `radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%)`,
              left: `${20 + i * 20}%`,
              top: '-50%',
              transform: `translate(${mousePosition.x * (i + 1) * 0.5}px, ${mousePosition.y * (i + 1) * 0.3}px) rotate(${mousePosition.x * (i + 1) * 2}deg)`,
              transition: 'transform 0.2s ease-out',
            }}
          />
        ))}
      </div>

      {/* Top Bar - Similar to Shein */}
      <div className="hidden lg:block bg-black/80 backdrop-blur-sm text-white text-xs py-1 relative z-10">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1">
              <MapPin className="w-3 h-3" />
              <span>Ship to: Ghana</span>
            </div>
            <div className="flex items-center space-x-1">
              <Truck className="w-3 h-3" />
              <span>Free Shipping Over GH₵200</span>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1">
              <Tag className="w-3 h-3" />
              <span>Up to 70% Off Selected Items</span>
            </div>
            <div className="flex items-center space-x-1">
              <Gift className="w-3 h-3" />
              <span>New Customer? Get 15% Off</span>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between h-16">
            
            {/* Logo */}
            <div 
              className="flex-shrink-0 transform transition-all duration-300"
              style={{
                transform: `translate(${mousePosition.x * 0.2}px, ${mousePosition.y * 0.1}px)`,
              }}
            >
              <Link 
                href="/" 
                className="flex items-center" 
                data-testid="logo-home"
              >
                <div className={`text-2xl font-display font-light tracking-wider transition-all duration-300 ${
                  scrolled ? 'text-white' : 'text-white opacity-90'
                }`}>
                  Dellore
                </div>
              </Link>
            </div>

            {/* Search Bar - Center */}
            <div className="hidden md:flex flex-1 max-w-lg mx-8">
              <div className="relative w-full">
                <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 ${
                  scrolled ? 'text-gray-300' : 'text-gray-400'
                }`} />
                <Input 
                  placeholder="Search for products, brands, and more..."
                  className={`pl-10 pr-4 py-2 w-full rounded-full border-0 transition-all duration-300 ${
                    scrolled 
                      ? 'bg-white/10 text-white placeholder:text-gray-300 focus:bg-white/20' 
                      : 'bg-white/20 text-white placeholder:text-gray-200 focus:bg-white/30'
                  } focus:ring-1 focus:ring-white/50`}
                  data-testid="search-input"
                />
              </div>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center space-x-6">
              <DropdownMenu>
                <DropdownMenuTrigger 
                  className={`transition-all duration-300 text-sm font-medium tracking-wide flex items-center group ${
                    scrolled ? 'text-white hover:text-gray-300' : 'text-white hover:text-gray-200'
                  }`} 
                  data-testid="nav-women"
                >
                  WOMEN
                  <ChevronDown className="w-3 h-3 ml-1 transition-transform duration-200 group-hover:rotate-180" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-64 bg-black/95 backdrop-blur-sm border-white/20 text-white">
                  <div className="p-2">
                    <div className="text-xs text-gray-300 uppercase tracking-wider mb-2">New & Trending</div>
                    <DropdownMenuItem asChild>
                      <Link href="/collections?collection=women&filter=new" className="w-full text-white hover:text-gray-300 flex items-center">
                        <Star className="w-3 h-3 mr-2" />
                        New Arrivals
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/collections?collection=women&filter=trending" className="w-full text-white hover:text-gray-300">Trending Now</Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-white/20" />
                    <div className="text-xs text-gray-300 uppercase tracking-wider mb-2">Categories</div>
                    <DropdownMenuItem asChild>
                      <Link href="/collections?collection=women&filter=dresses" className="w-full text-white hover:text-gray-300">Dresses</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/collections?collection=women&filter=tops" className="w-full text-white hover:text-gray-300">Tops & Blouses</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/collections?collection=women&filter=bottoms" className="w-full text-white hover:text-gray-300">Bottoms</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/collections?collection=women&filter=outerwear" className="w-full text-white hover:text-gray-300">Outerwear</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/collections?collection=women&filter=accessories" className="w-full text-white hover:text-gray-300">Accessories</Link>
                    </DropdownMenuItem>
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger 
                  className={`transition-all duration-300 text-sm font-medium tracking-wide flex items-center group ${
                    scrolled ? 'text-white hover:text-gray-300' : 'text-white hover:text-gray-200'
                  }`} 
                  data-testid="nav-men"
                >
                  MEN
                  <ChevronDown className="w-3 h-3 ml-1 transition-transform duration-200 group-hover:rotate-180" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-64 bg-black/95 backdrop-blur-sm border-white/20 text-white">
                  <div className="p-2">
                    <div className="text-xs text-gray-300 uppercase tracking-wider mb-2">New & Trending</div>
                    <DropdownMenuItem asChild>
                      <Link href="/collections?collection=men&filter=new" className="w-full text-white hover:text-gray-300 flex items-center">
                        <Star className="w-3 h-3 mr-2" />
                        New Arrivals
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/collections?collection=men&filter=trending" className="w-full text-white hover:text-gray-300">Trending Now</Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-white/20" />
                    <div className="text-xs text-gray-300 uppercase tracking-wider mb-2">Categories</div>
                    <DropdownMenuItem asChild>
                      <Link href="/collections?collection=men&filter=shirts" className="w-full text-white hover:text-gray-300">Shirts</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/collections?collection=men&filter=pants" className="w-full text-white hover:text-gray-300">Trousers & Pants</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/collections?collection=men&filter=outerwear" className="w-full text-white hover:text-gray-300">Outerwear</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/collections?collection=men&filter=accessories" className="w-full text-white hover:text-gray-300">Accessories</Link>
                    </DropdownMenuItem>
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger 
                  className={`transition-all duration-300 text-sm font-medium tracking-wide flex items-center group ${
                    scrolled ? 'text-white hover:text-gray-300' : 'text-white hover:text-gray-200'
                  }`} 
                  data-testid="nav-sale"
                >
                  SALE
                  <ChevronDown className="w-3 h-3 ml-1 transition-transform duration-200 group-hover:rotate-180" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-56 bg-red-900/95 backdrop-blur-sm border-red-500/20 text-white">
                  <div className="p-2">
                    <div className="text-xs text-red-200 uppercase tracking-wider mb-2">Hot Deals</div>
                    <DropdownMenuItem asChild>
                      <Link href="/sale?filter=up-to-70" className="w-full text-white hover:text-red-200 flex items-center">
                        <Tag className="w-3 h-3 mr-2" />
                        Up to 70% Off
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/sale?filter=clearance" className="w-full text-white hover:text-red-200">Clearance Sale</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/sale?filter=flash" className="w-full text-white hover:text-red-200">Flash Deals</Link>
                    </DropdownMenuItem>
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>

              <Link 
                href="/collections" 
                className={`transition-all duration-300 text-sm font-medium tracking-wide ${
                  scrolled ? 'text-white hover:text-gray-300' : 'text-white hover:text-gray-200'
                }`}
                data-testid="nav-collections"
              >
                COLLECTIONS
              </Link>
            </div>

            {/* Right Side Icons */}
            <div 
              className="flex items-center space-x-1"
              style={{
                transform: `translate(${mousePosition.x * -0.2}px, ${mousePosition.y * 0.1}px)`,
              }}
            >
              {/* Mobile Search */}
              <Button 
                variant="ghost" 
                size="sm" 
                className={`md:hidden transition-all duration-300 hover:scale-110 ${
                  scrolled ? 'text-white hover:bg-white/10' : 'text-white hover:bg-white/20'
                }`}
                data-testid="button-search-mobile"
              >
                <Search className="w-5 h-5" />
              </Button>
            
            {isAuthenticated && (
              <Button 
                variant="ghost" 
                size="sm" 
                className={`transition-all duration-300 hover:scale-110 ${
                  scrolled ? 'text-white hover:bg-white/10' : 'text-white hover:bg-white/20'
                }`}
                data-testid="button-wishlist"
              >
                <Heart className="w-5 h-5" />
              </Button>
            )}
            
            <Button 
              variant="ghost" 
              size="sm" 
              className={`transition-all duration-300 hover:scale-110 relative ${
                scrolled ? 'text-white hover:bg-white/10' : 'text-white hover:bg-white/20'
              }`}
              data-testid="button-cart"
              onClick={() => window.location.href = '/cart'}
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-white text-black text-xs rounded-full h-5 w-5 flex items-center justify-center animate-pulse">
                  {cartCount}
                </span>
              )}
            </Button>
            
            {isAuthenticated ? (
              <Button 
                variant="ghost" 
                size="sm" 
                className={`transition-all duration-300 hover:scale-110 ${
                  scrolled ? 'text-white hover:bg-white/10' : 'text-white hover:bg-white/20'
                }`}
                data-testid="button-account"
                onClick={() => window.location.href = '/account'}
              >
                <User className="w-5 h-5" />
              </Button>
            ) : (
              <Button 
                variant="ghost" 
                size="sm" 
                className={`transition-all duration-300 hover:scale-110 ${
                  scrolled ? 'text-white hover:bg-white/10' : 'text-white hover:bg-white/20'
                }`}
                data-testid="button-login"
                onClick={() => window.location.href = '/auth'}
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
                  className={`md:hidden transition-all duration-300 hover:scale-110 ${
                    scrolled ? 'text-white hover:bg-white/10' : 'text-white hover:bg-white/20'
                  }`}
                  data-testid="button-mobile-menu"
                >
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80 bg-black/95 backdrop-blur-md border-white/20">
                <div className="flex flex-col space-y-6 mt-8">
                  <div className="space-y-4">
                    <Link 
                      href="/collections?collection=women" 
                      className="block text-lg font-medium text-white hover:text-gray-300 transition-colors"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      WOMEN
                    </Link>
                    <Link 
                      href="/collections?collection=men" 
                      className="block text-lg font-medium text-white hover:text-gray-300 transition-colors"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      MEN
                    </Link>
                    <Link 
                      href="/sale" 
                      className="block text-lg font-medium text-red-300 hover:text-red-200 transition-colors"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      SALE
                    </Link>
                    <Link 
                      href="/collections" 
                      className="block text-lg font-medium text-white hover:text-gray-300 transition-colors"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      COLLECTIONS
                    </Link>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}