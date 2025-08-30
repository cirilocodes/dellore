import { useQuery } from "@tanstack/react-query";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, ShoppingCart } from "lucide-react";
import { Link } from "wouter";

interface Product {
  id: string;
  name: string;
  slug: string;
  basePrice: string;
  imageUrls: string[] | null;
  colors: string[] | null;
  collectionId: string | null;
}

interface Collection {
  id: string;
  name: string;
  slug: string;
  description: string | null;
}

export default function Collections() {
  const { data: products, isLoading: productsLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const { data: collections, isLoading: collectionsLoading } = useQuery<Collection[]>({
    queryKey: ["/api/collections"],
  });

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
    <div className="min-h-screen bg-background text-foreground">
      <Navigation />
      
      {/* Hero Section */}
      <section className="py-16 bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-display font-light mb-6" data-testid="text-collections-title">
            Our Collections
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto" data-testid="text-collections-subtitle">
            Discover our curated selection of luxury fashion pieces, each crafted with the finest materials and attention to detail
          </p>
        </div>
      </section>

      {/* Collections Filter */}
      {!collectionsLoading && collections && collections.length > 0 && (
        <section className="py-8 bg-background border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap gap-4 justify-center">
              <Button variant="outline" data-testid="button-filter-all">
                All Collections
              </Button>
              {collections.map((collection) => (
                <Button 
                  key={collection.id} 
                  variant="ghost"
                  data-testid={`button-filter-${collection.slug}`}
                >
                  {collection.name}
                </Button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Products Grid */}
      <section className="py-16 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {productsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="bg-muted rounded-lg h-96 mb-4"></div>
                  <div className="h-4 bg-muted rounded mb-2"></div>
                  <div className="h-3 bg-muted rounded w-2/3 mb-2"></div>
                  <div className="h-4 bg-muted rounded w-1/3"></div>
                </div>
              ))}
            </div>
          ) : products && products.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {products.map((product) => (
                <Card key={product.id} className="group cursor-pointer hover-lift" data-testid={`product-${product.id}`}>
                  <div className="relative overflow-hidden rounded-t-lg">
                    <Link href={`/collections/${product.slug}`}>
                      <img 
                        src={getImageUrl(product.imageUrls)} 
                        alt={product.name}
                        className="w-full h-80 object-cover group-hover:scale-105 transition-transform duration-500" 
                        data-testid={`image-product-${product.id}`}
                      />
                    </Link>
                    
                    <button 
                      className="absolute top-4 right-4 p-2 bg-background/80 backdrop-blur-sm rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      data-testid={`button-wishlist-${product.id}`}
                    >
                      <Heart className="w-4 h-4" />
                    </button>

                    <button 
                      className="absolute bottom-4 left-4 right-4 bg-primary text-primary-foreground py-2 px-4 opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0 text-sm"
                      data-testid={`button-add-cart-${product.id}`}
                    >
                      Add to Cart
                    </button>
                  </div>
                  
                  <CardContent className="p-4">
                    <Link href={`/collections/${product.slug}`}>
                      <h3 className="font-display text-lg mb-2 hover:text-accent transition-colors" data-testid={`text-product-name-${product.id}`}>
                        {product.name}
                      </h3>
                    </Link>
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-semibold" data-testid={`text-product-price-${product.id}`}>
                        {formatPrice(product.basePrice)}
                      </span>
                      {product.colors && (
                        <div className="flex space-x-1" data-testid={`colors-product-${product.id}`}>
                          {getColorDots(product.colors)}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <p className="text-muted-foreground text-lg" data-testid="text-no-products">
                No products available at the moment.
              </p>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
