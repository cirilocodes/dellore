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

      <div className="relative max-w-7xl mx-auto px-6">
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
              <img 
                src="@assets/Dellore_1757297270011.jpg" 
                alt="Dellore" 
                className={`h-8 transition-all duration-300 ${
                  scrolled ? 'filter invert' : 'filter invert opacity-90'
                }`}
              />
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <DropdownMenu>
              <DropdownMenuTrigger 
                className={`transition-all duration-300 text-sm font-medium tracking-wide flex items-center group ${
                  scrolled ? 'text-white hover:text-gray-300' : 'text-white hover:text-gray-200'
                }`} 
                data-testid="nav-women"
                style={{
                  transform: `translateY(${mousePosition.y * 0.1}px)`,
                }}
              >
                WOMEN
                <ChevronDown className="w-3 h-3 ml-1 transition-transform duration-200 group-hover:rotate-180" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-48 bg-black/90 backdrop-blur-sm border-white/20 text-white">
                <DropdownMenuItem asChild>
                  <Link href="/collections?collection=women&filter=new" className="w-full text-white hover:text-gray-300">New Arrivals</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/collections?collection=women&filter=dresses" className="w-full text-white hover:text-gray-300">Dresses</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/collections?collection=women&filter=tops" className="w-full text-white hover:text-gray-300">Tops</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/collections?collection=women&filter=bottoms" className="w-full text-white hover:text-gray-300">Bottoms</Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger 
                className={`transition-all duration-300 text-sm font-medium tracking-wide flex items-center group ${
                  scrolled ? 'text-white hover:text-gray-300' : 'text-white hover:text-gray-200'
                }`} 
                data-testid="nav-men"
                style={{
                  transform: `translateY(${mousePosition.y * 0.1}px)`,
                }}
              >
                MEN
                <ChevronDown className="w-3 h-3 ml-1 transition-transform duration-200 group-hover:rotate-180" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-48 bg-black/90 backdrop-blur-sm border-white/20 text-white">
                <DropdownMenuItem asChild>
                  <Link href="/collections?collection=men&filter=new" className="w-full text-white hover:text-gray-300">New Arrivals</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/collections?collection=men&filter=shirts" className="w-full text-white hover:text-gray-300">Shirts</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/collections?collection=men&filter=pants" className="w-full text-white hover:text-gray-300">Trousers</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/collections?collection=men&filter=outerwear" className="w-full text-white hover:text-gray-300">Outerwear</Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Link 
              href="/collections" 
              className={`transition-all duration-300 text-sm font-medium tracking-wide ${
                scrolled ? 'text-white hover:text-gray-300' : 'text-white hover:text-gray-200'
              }`}
              data-testid="nav-collections"
              style={{
                transform: `translateY(${mousePosition.y * 0.1}px)`,
              }}
            >
              COLLECTIONS
            </Link>
            
            <Link 
              href="/about" 
              className={`transition-all duration-300 text-sm font-medium tracking-wide ${
                scrolled ? 'text-white hover:text-gray-300' : 'text-white hover:text-gray-200'
              }`}
              data-testid="nav-about"
              style={{
                transform: `translateY(${mousePosition.y * 0.1}px)`,
              }}
            >
              ABOUT
            </Link>
          </div>

          {/* Right Side Icons */}
          <div 
            className="flex items-center space-x-2"
            style={{
              transform: `translate(${mousePosition.x * -0.2}px, ${mousePosition.y * 0.1}px)`,
            }}
          >
            <Button 
              variant="ghost" 
              size="sm" 
              className={`transition-all duration-300 hover:scale-110 ${
                scrolled ? 'text-white hover:bg-white/10' : 'text-white hover:bg-white/20'
              }`}
              data-testid="button-search"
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
                      href="/collections" 
                      className="block text-lg font-medium text-white hover:text-gray-300 transition-colors"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      COLLECTIONS
                    </Link>
                    <Link 
                      href="/about" 
                      className="block text-lg font-medium text-white hover:text-gray-300 transition-colors"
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