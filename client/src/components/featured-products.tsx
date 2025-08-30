import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Heart, ShoppingCart } from "lucide-react";
import { Link } from "wouter";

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
  const { data: featuredProducts, isLoading } = useQuery<FeaturedProduct[]>({
    queryKey: ["/api/featured-products"],
  });

  if (isLoading) {
    return (
      <section className="py-24 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-display font-light mb-6">
              Featured This Season
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Carefully curated pieces that embody the essence of contemporary elegance
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-muted rounded-lg h-96 mb-4"></div>
                <div className="h-4 bg-muted rounded mb-2"></div>
                <div className="h-3 bg-muted rounded w-2/3 mb-2"></div>
                <div className="h-4 bg-muted rounded w-1/3"></div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  const getImageUrl = (imageUrls: string[] | null) => {
    if (imageUrls && imageUrls.length > 0) {
      return imageUrls[0];
    }
    return "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=800"; // Elegant luxury fashion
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
    <section className="py-24 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-display font-light mb-6" data-testid="text-featured-title">
            Featured This Season
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto" data-testid="text-featured-description">
            Carefully curated pieces that embody the essence of contemporary elegance
          </p>
        </div>

        {featuredProducts && featuredProducts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 stagger-animation">
            {featuredProducts.map((item, index) => (
              <div 
                key={item.id} 
                className="group cursor-pointer hover-lift" 
                style={{"--stagger": index + 1} as React.CSSProperties}
                data-testid={`product-featured-${item.product.id}`}
              >
                <div className="relative overflow-hidden rounded-lg bg-card">
                  <Link href={`/collections/${item.product.slug}`}>
                    <img 
                      src={getImageUrl(item.product.imageUrls)} 
                      alt={item.product.name}
                      className="w-full h-96 object-cover group-hover:scale-105 transition-transform duration-500" 
                      data-testid={`image-product-${item.product.id}`}
                    />
                  </Link>
                  
                  <button 
                    className="absolute top-4 right-4 p-2 bg-background/80 backdrop-blur-sm rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    data-testid={`button-wishlist-${item.product.id}`}
                  >
                    <Heart className="w-5 h-5" />
                  </button>

                  <button 
                    className="absolute bottom-4 left-4 right-4 bg-primary text-primary-foreground py-2 px-4 opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0"
                    data-testid={`button-add-cart-${item.product.id}`}
                  >
                    Add to Cart
                  </button>
                </div>
                
                <div className="pt-4 space-y-2">
                  <Link href={`/collections/${item.product.slug}`}>
                    <h3 className="font-display text-lg hover:text-accent transition-colors" data-testid={`text-product-name-${item.product.id}`}>
                      {item.product.name}
                    </h3>
                  </Link>
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-semibold" data-testid={`text-product-price-${item.product.id}`}>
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
            <p className="text-muted-foreground text-lg" data-testid="text-no-featured-products">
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
