import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Navigation } from "@/components/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { apiRequest } from "@/lib/queryClient";
import { Heart, ShoppingCart, Trash2, ArrowLeft } from "lucide-react";

interface WishlistItem {
  id: string;
  product: {
    id: string;
    name: string;
    slug: string;
    basePrice: string;
    imageUrls: string[] | null;
  };
}

export default function WishlistPage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Redirect to auth if not logged in
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Please sign in",
        description: "You need to be logged in to view your wishlist",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/auth";
      }, 500);
    }
  }, [isAuthenticated, authLoading, toast]);

  const { data: wishlist, isLoading: wishlistLoading } = useQuery<WishlistItem[]>({
    queryKey: ["/api/wishlist"],
    enabled: !!user,
  });

  const removeFromWishlistMutation = useMutation({
    mutationFn: async (productId: string) => {
      await apiRequest("DELETE", `/api/wishlist/${productId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wishlist"] });
      toast({
        title: "Removed from wishlist",
        description: "Item has been removed from your wishlist",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to remove item from wishlist",
        variant: "destructive",
      });
    },
  });

  const addToCartMutation = useMutation({
    mutationFn: async (productId: string) => {
      await apiRequest("POST", "/api/cart/add", {
        productId,
        quantity: 1,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      toast({
        title: "Added to cart",
        description: "Item has been added to your cart",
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

  const formatPrice = (price: string) => {
    return `₵${parseFloat(price).toFixed(2)}`;
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin h-8 w-8 border-2 border-accent border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // Will redirect in useEffect
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <Button
              variant="ghost"
              size="icon"
              asChild
              data-testid="button-back"
            >
              <Link href="/">
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <div>
              <h1 className="text-3xl font-display font-light" data-testid="text-wishlist-title">
                My Wishlist
              </h1>
              <p className="text-muted-foreground mt-1" data-testid="text-wishlist-subtitle">
                {wishlist?.length || 0} {(wishlist?.length || 0) === 1 ? 'item' : 'items'} saved for later
              </p>
            </div>
          </div>
        </div>

        {wishlistLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i} className="overflow-hidden">
                <div className="animate-pulse">
                  <div className="aspect-square bg-muted"></div>
                  <CardContent className="p-4 space-y-2">
                    <div className="h-4 bg-muted rounded w-3/4"></div>
                    <div className="h-4 bg-muted rounded w-1/2"></div>
                    <div className="h-8 bg-muted rounded"></div>
                  </CardContent>
                </div>
              </Card>
            ))}
          </div>
        ) : wishlist && wishlist.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {wishlist.map((item) => (
              <Card key={item.id} className="overflow-hidden group" data-testid={`wishlist-item-${item.product.id}`}>
                <div className="relative aspect-square overflow-hidden">
                  {item.product.imageUrls && item.product.imageUrls.length > 0 ? (
                    <img
                      src={item.product.imageUrls[0]}
                      alt={item.product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                      data-testid={`img-product-${item.product.id}`}
                    />
                  ) : (
                    <div className="w-full h-full bg-muted flex items-center justify-center">
                      <Heart className="w-12 h-12 text-muted-foreground" />
                    </div>
                  )}
                  
                  {/* Remove from wishlist button */}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute top-2 right-2 bg-background/80 hover:bg-background text-foreground"
                    onClick={() => removeFromWishlistMutation.mutate(item.product.id)}
                    disabled={removeFromWishlistMutation.isPending}
                    data-testid={`button-remove-wishlist-${item.product.id}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                
                <CardContent className="p-4">
                  <Link href={`/collections/${item.product.slug}`}>
                    <h3 
                      className="font-medium hover:text-accent transition-colors cursor-pointer" 
                      data-testid={`text-product-name-${item.product.id}`}
                    >
                      {item.product.name}
                    </h3>
                  </Link>
                  <p className="text-lg font-semibold mt-2" data-testid={`text-product-price-${item.product.id}`}>
                    {formatPrice(item.product.basePrice)}
                  </p>
                  
                  <div className="flex gap-2 mt-4">
                    <Button
                      size="sm"
                      className="flex-1"
                      onClick={() => addToCartMutation.mutate(item.product.id)}
                      disabled={addToCartMutation.isPending}
                      data-testid={`button-add-to-cart-${item.product.id}`}
                    >
                      <ShoppingCart className="w-4 h-4 mr-2" />
                      Add to Cart
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <Heart className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-2xl font-medium mb-2" data-testid="text-empty-wishlist-title">
              Your wishlist is empty
            </h2>
            <p className="text-muted-foreground mb-6" data-testid="text-empty-wishlist-description">
              Start browsing and add items you love to your wishlist
            </p>
            <Button asChild data-testid="button-browse-products">
              <Link href="/collections">
                Browse Products
              </Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}