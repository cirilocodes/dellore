import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/queryClient";
import { Heart, ShoppingCart, Star } from "lucide-react";
import { useState } from "react";

interface Product {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  shortDescription: string | null;
  basePrice: string;
  compareAtPrice: string | null;
  imageUrls: string[] | null;
  colors: string[] | null;
  sizes: string[] | null;
  stockQuantity: number;
  tags: string[] | null;
}

export default function ProductPage() {
  const [, params] = useRoute("/collections/:slug");
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [quantity, setQuantity] = useState(1);
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: product, isLoading } = useQuery<Product>({
    queryKey: [`/api/products/slug/${params?.slug}`],
    enabled: !!params?.slug,
  });
  
  const addToCartMutation = useMutation({
    mutationFn: async () => {
      if (!product) throw new Error("No product selected");
      await apiRequest("POST", "/api/cart/add", {
        productId: product.id,
        quantity,
        selectedSize,
        selectedColor,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      toast({
        title: "Added to cart",
        description: `${product?.name} has been added to your cart`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add item to cart",
        variant: "destructive",
      });
    },
  });
  
  const addToWishlistMutation = useMutation({
    mutationFn: async () => {
      if (!product) throw new Error("No product selected");
      if (!isAuthenticated) {
        throw new Error("Please sign in to add items to your wishlist");
      }
      await apiRequest("POST", "/api/wishlist", {
        productId: product.id,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wishlist"] });
      toast({
        title: "Added to wishlist",
        description: `${product?.name} has been saved to your wishlist`,
      });
    },
    onError: (error: any) => {
      if (error.message?.includes("sign in")) {
        toast({
          title: "Sign in required",
          description: "Please sign in to add items to your wishlist",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/auth";
        }, 1500);
      } else if (error.message?.includes("already exists")) {
        toast({
          title: "Already in wishlist",
          description: "This item is already in your wishlist",
        });
      } else {
        toast({
          title: "Error",
          description: error.message || "Failed to add item to wishlist",
          variant: "destructive",
        });
      }
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid md:grid-cols-2 gap-12">
            <div className="animate-pulse">
              <div className="bg-muted rounded-lg h-96 mb-4"></div>
              <div className="grid grid-cols-4 gap-2">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="bg-muted rounded h-20"></div>
                ))}
              </div>
            </div>
            <div className="animate-pulse space-y-4">
              <div className="h-8 bg-muted rounded w-3/4"></div>
              <div className="h-6 bg-muted rounded w-1/2"></div>
              <div className="h-4 bg-muted rounded"></div>
              <div className="h-4 bg-muted rounded"></div>
              <div className="h-4 bg-muted rounded w-5/6"></div>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <h1 className="text-2xl font-display mb-4" data-testid="text-product-not-found">Product not found</h1>
          <p className="text-muted-foreground mb-8">The product you're looking for doesn't exist.</p>
          <Button asChild data-testid="button-back-collections">
            <a href="/collections">Back to Collections</a>
          </Button>
        </div>
        <Footer />
      </div>
    );
  }

  const getImageUrl = (imageUrls: string[] | null) => {
    if (imageUrls && imageUrls.length > 0) {
      return imageUrls[0];
    }
    return "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=1000"; // Elegant luxury fashion
  };

  const formatPrice = (price: string) => {
    return `GHS ${parseFloat(price).toLocaleString()}`;
  };

  const getColorClass = (color: string) => {
    switch (color.toLowerCase()) {
      case 'black': return 'bg-gray-900';
      case 'white': return 'bg-white border-2';
      case 'gold': return 'bg-amber-600';
      default: return 'bg-gray-500';
    }
  };

  const isInStock = product.stockQuantity > 0;

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid md:grid-cols-2 gap-12">
          {/* Product Images */}
          <div>
            <div className="mb-4">
              <img 
                src={getImageUrl(product.imageUrls)} 
                alt={product.name}
                className="w-full rounded-lg shadow-lg" 
                data-testid="image-product-main"
              />
            </div>
            
            {/* Thumbnail grid */}
            {product.imageUrls && product.imageUrls.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {product.imageUrls.slice(0, 4).map((url, index) => (
                  <img 
                    key={index}
                    src={url} 
                    alt={`${product.name} ${index + 1}`}
                    className="w-full h-20 object-cover rounded cursor-pointer hover:opacity-80 transition-opacity"
                    data-testid={`image-product-thumb-${index}`}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Product Details */}
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-display font-light mb-2" data-testid="text-product-name">
                {product.name}
              </h1>
              
              <div className="flex items-center gap-4 mb-4">
                <span className="text-2xl font-semibold" data-testid="text-product-price">
                  {formatPrice(product.basePrice)}
                </span>
                {product.compareAtPrice && (
                  <span className="text-lg text-muted-foreground line-through" data-testid="text-product-compare-price">
                    {formatPrice(product.compareAtPrice)}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 mb-4">
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} className="w-4 h-4 fill-accent text-accent" />
                  ))}
                </div>
                <span className="text-sm text-muted-foreground" data-testid="text-product-rating">
                  (4.8) • 24 reviews
                </span>
              </div>
            </div>

            {/* Stock Status */}
            <div>
              {isInStock ? (
                <Badge variant="secondary" data-testid="badge-in-stock">
                  In Stock ({product.stockQuantity} available)
                </Badge>
              ) : (
                <Badge variant="destructive" data-testid="badge-out-stock">
                  Out of Stock
                </Badge>
              )}
            </div>

            {/* Description */}
            {product.description && (
              <div>
                <p className="text-muted-foreground leading-relaxed" data-testid="text-product-description">
                  {product.description}
                </p>
              </div>
            )}

            {/* Size Selection */}
            {product.sizes && product.sizes.length > 0 && (
              <div>
                <h3 className="text-sm font-medium mb-3" data-testid="text-size-label">Size</h3>
                <div className="flex gap-2">
                  {product.sizes.map((size) => (
                    <Button
                      key={size}
                      variant={selectedSize === size ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedSize(size)}
                      data-testid={`button-size-${size}`}
                    >
                      {size}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Color Selection */}
            {product.colors && product.colors.length > 0 && (
              <div>
                <h3 className="text-sm font-medium mb-3" data-testid="text-color-label">Color</h3>
                <div className="flex gap-2">
                  {product.colors.map((color) => (
                    <button
                      key={color}
                      className={`w-8 h-8 rounded-full ${getColorClass(color)} ${
                        selectedColor === color ? 'ring-2 ring-offset-2 ring-accent' : ''
                      }`}
                      onClick={() => setSelectedColor(color)}
                      title={color}
                      data-testid={`button-color-${color}`}
                    />
                  ))}
                </div>
                {selectedColor && (
                  <p className="text-sm text-muted-foreground mt-2" data-testid="text-selected-color">
                    Selected: {selectedColor}
                  </p>
                )}
              </div>
            )}

            {/* Quantity */}
            <div>
              <h3 className="text-sm font-medium mb-3" data-testid="text-quantity-label">Quantity</h3>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                  data-testid="button-quantity-decrease"
                >
                  -
                </Button>
                <span className="w-12 text-center" data-testid="text-quantity">{quantity}</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setQuantity(quantity + 1)}
                  disabled={quantity >= product.stockQuantity}
                  data-testid="button-quantity-increase"
                >
                  +
                </Button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <Button 
                className="w-full" 
                size="lg"
                disabled={!isInStock || addToCartMutation.isPending}
                onClick={() => addToCartMutation.mutate()}
                data-testid="button-add-to-cart"
              >
                <ShoppingCart className="w-5 h-5 mr-2" />
                {addToCartMutation.isPending ? "Adding..." : "Add to Cart"}
              </Button>
              
              <Button 
                variant="outline" 
                className="w-full" 
                size="lg"
                disabled={addToWishlistMutation.isPending}
                onClick={() => addToWishlistMutation.mutate()}
                data-testid="button-add-to-wishlist"
              >
                <Heart className="w-5 h-5 mr-2" />
                {addToWishlistMutation.isPending ? "Adding..." : "Add to Wishlist"}
              </Button>
            </div>

            {/* Tags */}
            {product.tags && product.tags.length > 0 && (
              <div>
                <h3 className="text-sm font-medium mb-3" data-testid="text-tags-label">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {product.tags.map((tag, index) => (
                    <Badge key={index} variant="secondary" data-testid={`tag-${tag}`}>
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Product Details Tabs */}
        <div className="mt-16">
          <Card>
            <CardContent className="p-8">
              <h3 className="text-xl font-display mb-4" data-testid="text-details-title">Product Details</h3>
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h4 className="font-medium mb-2" data-testid="text-care-title">Care Instructions</h4>
                  <ul className="text-muted-foreground space-y-1">
                    <li>• Dry clean only</li>
                    <li>• Do not bleach</li>
                    <li>• Iron on low heat</li>
                    <li>• Store on padded hangers</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium mb-2" data-testid="text-materials-title">Materials</h4>
                  <ul className="text-muted-foreground space-y-1">
                    <li>• 100% Premium Silk</li>
                    <li>• Lined with finest cotton</li>
                    <li>• Hand-finished details</li>
                    <li>• Sustainable sourcing</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Footer />
    </div>
  );
}
