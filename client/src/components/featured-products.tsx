import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Heart, ShoppingCart } from "lucide-react";
import { Link } from "wouter";
import { useState, useEffect } from "react";

interface FeaturedProduct {
  id: string;
  productId: string;
  sortOrder: number;
  isActive: boolean;
  product: {
    id: string;
    name: string;
    slug: string;
    basePrice: string;
    imageUrls: string[] | null;
    colors: string[] | null;
  };
}

export function FeaturedProducts() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [scrollY, setScrollY] = useState(0);
  
  const { data: featuredProducts, isLoading } = useQuery<FeaturedProduct[]>({
    queryKey: ["/api/featured-products"],
  });
  
  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    const handleMouseMove = (e: MouseEvent) => {
      const rect = document.getElementById('featured-container')?.getBoundingClientRect();
      if (rect) {
        setMousePosition({
          x: ((e.clientX - rect.left) / rect.width - 0.5) * 25,
          y: ((e.clientY - rect.top) / rect.height - 0.5) * 25,
        });
      }
    };

    window.addEventListener('scroll', handleScroll);
    const container = document.getElementById('featured-container');
    container?.addEventListener('mousemove', handleMouseMove);
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      container?.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  if (isLoading) {
    return (
      <section className="py-24 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-display font-light mb-6 text-black">
              Featured This Season
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Carefully curated pieces that embody the essence of contemporary elegance
            </p>
          </div>

          <div className="flex items-center justify-center py-16">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
            <span className="ml-3 text-gray-600">Loading featured products...</span>
          </div>
        </div>
      </section>
    );
  }

  const getImageUrl = (imageUrls: string[] | null) => {
    if (imageUrls && imageUrls.length > 0) {
      return imageUrls[0];
    }
    return "https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=800"; // Fashionable Black male model
  };

  const formatPrice = (price: string) => {
    return `GHS ${parseFloat(price).toLocaleString()}`;
  };

  const getColorDots = (colors: string[] | null) => {
    if (!colors || colors.length === 0) return null;
    
    return colors.slice(0, 3).map((color, index) => {
      const colorClass = color === 'black' ? 'bg-gray-900' : 
                        color === 'white' ? 'bg-white' : 
                        color === 'gold' ? 'bg-amber-600' : 
                        'bg-gray-500';
      
      return (
        <div key={index} className={`w-3 h-3 ${colorClass} rounded-full border`}></div>
      );
    });
  };

  return (
    <section className="relative py-32 bg-gradient-to-br from-gray-900 via-black to-gray-800 overflow-hidden" id="featured-container">
      {/* Enhanced Background Elements */}
      <div className="absolute inset-0">
        {/* Luxury Fashion Pattern */}
        {[...Array(10)].map((_, i) => (
          <div
            key={i}
            className="absolute border border-gray-200/30 transition-all duration-700"
            style={{
              width: `${40 + i * 20}px`,
              height: `${40 + i * 20}px`,
              left: `${(i * 11) % 90}%`,
              top: `${(i * 17) % 90}%`,
              transform: `translate(${mousePosition.x * (i + 1) * 0.05}px, ${mousePosition.y * (i + 1) * 0.03}px) rotate(${i * 36}deg) scale(${1 + Math.abs(mousePosition.x) * 0.002})`,
              clipPath: i % 2 === 0 ? 'polygon(50% 0%, 0% 100%, 100% 100%)' : 'polygon(0% 0%, 100% 0%, 50% 100%)',
              opacity: 0.6 + Math.abs(mousePosition.y) * 0.003,
            }}
          />
        ))}
        
        {/* Subtle Gradient Flow */}
        <div 
          className="absolute inset-0 opacity-30"
          style={{
            background: `radial-gradient(ellipse at ${50 + mousePosition.x * 0.2}% ${50 + mousePosition.y * 0.2}%, rgba(0,0,0,0.05) 0%, transparent 50%)`,
            transform: `scale(${1.1 + scrollY * 0.0001})`,
          }}
        ></div>
      </div>
      
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div 
          className="text-center mb-20"
          style={{
            transform: `translateY(${mousePosition.y * 0.05}px)`,
          }}
        >
          <h2 
            className="text-5xl md:text-6xl font-display font-light mb-8 text-white transition-all duration-300" 
            data-testid="text-featured-title"
            style={{
              transform: `translateX(${mousePosition.x * 0.03}px)`,
            }}
          >
            Featured This Season
          </h2>
          <p 
            className="text-xl text-gray-300 max-w-2xl mx-auto transition-all duration-300" 
            data-testid="text-featured-description"
            style={{
              transform: `translateX(${mousePosition.x * -0.02}px)`,
            }}
          >
            Carefully curated pieces that embody the essence of contemporary elegance
          </p>
        </div>

        {featuredProducts && featuredProducts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {featuredProducts.map((item, index) => (
              <div 
                key={item.id} 
                className="group cursor-pointer transition-all duration-500 hover:scale-105" 
                style={{
                  transform: `translate(${mousePosition.x * (index + 1) * 0.02}px, ${mousePosition.y * (index + 1) * 0.015}px)`,
                  transitionDelay: `${index * 100}ms`,
                }}
                data-testid={`product-featured-${item.product.id}`}
              >
                <div 
                  className="relative overflow-hidden bg-white shadow-xl hover:shadow-2xl transition-all duration-500"
                  style={{
                    clipPath: 'polygon(0 0, 95% 0, 100% 5%, 100% 100%, 5% 100%, 0 95%)',
                  }}
                >
                  <Link href={`/collections/${item.product.slug}`}>
                    <img 
                      src={getImageUrl(item.product.imageUrls)} 
                      alt={item.product.name}
                      className="w-full h-[400px] object-cover group-hover:scale-110 transition-transform duration-700" 
                      data-testid={`image-product-${item.product.id}`}
                    />
                  </Link>
                  
                  {/* Enhanced Hover Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  
                  {/* Interactive Geometric Accent */}
                  <div 
                    className="absolute top-4 right-4 w-8 h-8 border border-white/50 rotate-45 opacity-0 group-hover:opacity-100 transition-all duration-300"
                    style={{
                      transform: `rotate(45deg) scale(${1 + Math.abs(mousePosition.x) * 0.01})`,
                    }}
                  ></div>
                  
                  <button 
                    className="absolute top-4 right-4 p-2 bg-white/90 backdrop-blur-sm rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white"
                    data-testid={`button-wishlist-${item.product.id}`}
                  >
                    <Heart className="w-5 h-5" />
                  </button>

                  <button 
                    className="absolute bottom-4 left-4 right-4 bg-black text-white py-2 px-4 opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0 hover:bg-gray-800"
                    data-testid={`button-add-cart-${item.product.id}`}
                  >
                    Add to Cart
                  </button>
                </div>
                
                <div className="pt-4 space-y-2">
                  <Link href={`/collections/${item.product.slug}`}>
                    <h3 className="font-display text-lg text-white hover:text-gray-300 transition-colors" data-testid={`text-product-name-${item.product.id}`}>
                      {item.product.name}
                    </h3>
                  </Link>
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-semibold text-white" data-testid={`text-product-price-${item.product.id}`}>
                      {formatPrice(item.product.basePrice)}
                    </span>
                    {item.product.colors && (
                      <div className="flex space-x-1" data-testid={`colors-product-${item.product.id}`}>
                        {getColorDots(item.product.colors)}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <p className="text-gray-600 text-lg" data-testid="text-no-featured-products">
              No featured products available at the moment.
            </p>
          </div>
        )}

        <div className="text-center mt-16">
          <Button variant="outline" size="lg" asChild data-testid="button-view-collections">
            <Link href="/collections">
              View All Collections
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
