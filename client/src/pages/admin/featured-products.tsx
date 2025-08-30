import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Navigation } from "@/components/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Plus, X } from "lucide-react";

interface Product {
  id: string;
  name: string;
  slug: string;
  basePrice: string;
  imageUrls: string[] | null;
  isFeatured: boolean;
}

interface FeaturedProduct {
  id: string;
  productId: string;
  sortOrder: number;
  product: Product;
}

export default function AdminFeaturedProducts() {
  const { toast } = useToast();
  const { user, isLoading } = useAuth();
  const queryClient = useQueryClient();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

  // Redirect to home if not authorized admin
  useEffect(() => {
    if (!isLoading && user?.email !== 'delloreofficial@gmail.com') {
      toast({
        title: "Access Denied",
        description: "Admin access required",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/";
      }, 500);
      return;
    }
  }, [user, isLoading, toast]);

  const { data: featuredProducts, isLoading: featuredLoading } = useQuery<FeaturedProduct[]>({
    queryKey: ["/api/featured-products"],
    enabled: user?.email === 'delloreofficial@gmail.com',
  });

  const { data: allProducts, isLoading: productsLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
    enabled: user?.email === 'delloreofficial@gmail.com',
  });

  const addFeaturedMutation = useMutation({
    mutationFn: async (productId: string) => {
      await apiRequest("POST", "/api/featured-products", {
        productId,
        sortOrder: (featuredProducts?.length || 0) + 1,
        isActive: true,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/featured-products"] });
      setIsAddDialogOpen(false);
      toast({
        title: "Success",
        description: "Product added to featured list",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/auth";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to add featured product",
        variant: "destructive",
      });
    },
  });

  const removeFeaturedMutation = useMutation({
    mutationFn: async (productId: string) => {
      await apiRequest("DELETE", `/api/featured-products/${productId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/featured-products"] });
      toast({
        title: "Success",
        description: "Product removed from featured list",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/auth";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to remove featured product",
        variant: "destructive",
      });
    },
  });

  if (isLoading || user?.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin h-8 w-8 border-2 border-accent border-t-transparent rounded-full"></div>
      </div>
    );
  }

  const getImageUrl = (imageUrls: string[] | null) => {
    if (imageUrls && imageUrls.length > 0) {
      return imageUrls[0];
    }
    return "https://images.unsplash.com/photo-1595777457583-95e059d581b8?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=200";
  };

  const formatPrice = (price: string) => {
    return `GHS ${parseFloat(price).toLocaleString()}`;
  };

  const featuredProductIds = featuredProducts?.map(fp => fp.productId) || [];
  const availableProducts = allProducts?.filter(p => !featuredProductIds.includes(p.id)) || [];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-display font-light" data-testid="text-featured-title">Featured Products Management</h1>
              <p className="text-muted-foreground" data-testid="text-featured-description">Curate the featured products displayed on the homepage</p>
            </div>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button data-testid="button-add-featured">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Featured Product
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Select Product to Feature</DialogTitle>
                </DialogHeader>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
                  {productsLoading ? (
                    <div className="col-span-full text-center py-8">
                      <div className="animate-spin h-8 w-8 border-2 border-accent border-t-transparent rounded-full mx-auto"></div>
                    </div>
                  ) : availableProducts.length > 0 ? (
                    availableProducts.map((product) => (
                      <Card key={product.id} className="cursor-pointer hover:shadow-lg transition-shadow" data-testid={`card-available-${product.id}`}>
                        <CardContent className="p-4">
                          <img 
                            src={getImageUrl(product.imageUrls)} 
                            alt={product.name}
                            className="w-full h-32 object-cover rounded mb-3"
                            data-testid={`image-available-${product.id}`}
                          />
                          <h3 className="font-medium mb-1" data-testid={`text-available-name-${product.id}`}>{product.name}</h3>
                          <p className="text-sm text-muted-foreground mb-3" data-testid={`text-available-price-${product.id}`}>
                            {formatPrice(product.basePrice)}
                          </p>
                          <Button 
                            onClick={() => addFeaturedMutation.mutate(product.id)}
                            disabled={addFeaturedMutation.isPending}
                            className="w-full"
                            data-testid={`button-add-${product.id}`}
                          >
                            {addFeaturedMutation.isPending ? "Adding..." : "Add to Featured"}
                          </Button>
                        </CardContent>
                      </Card>
                    ))
                  ) : (
                    <div className="col-span-full text-center py-8 text-muted-foreground" data-testid="text-no-available">
                      No products available to feature
                    </div>
                  )}
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Current Featured Products */}
        <Card>
          <CardHeader>
            <CardTitle data-testid="text-current-featured">Current Featured Products</CardTitle>
          </CardHeader>
          <CardContent>
            {featuredLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin h-8 w-8 border-2 border-accent border-t-transparent rounded-full mx-auto"></div>
              </div>
            ) : featuredProducts && featuredProducts.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {featuredProducts.map((item) => (
                  <div key={item.id} className="border border-border rounded-lg p-4" data-testid={`card-featured-${item.product.id}`}>
                    <div className="relative">
                      <img 
                        src={getImageUrl(item.product.imageUrls)} 
                        alt={item.product.name}
                        className="w-full aspect-square object-cover rounded-lg mb-3"
                        data-testid={`image-featured-${item.product.id}`}
                      />
                      <Button
                        variant="destructive"
                        size="icon"
                        className="absolute top-2 right-2"
                        onClick={() => removeFeaturedMutation.mutate(item.productId)}
                        disabled={removeFeaturedMutation.isPending}
                        data-testid={`button-remove-${item.product.id}`}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                    <div className="space-y-2">
                      <h4 className="font-medium" data-testid={`text-featured-name-${item.product.id}`}>
                        {item.product.name}
                      </h4>
                      <p className="text-sm text-muted-foreground" data-testid={`text-featured-price-${item.product.id}`}>
                        {formatPrice(item.product.basePrice)}
                      </p>
                      <p className="text-xs text-muted-foreground" data-testid={`text-featured-order-${item.product.id}`}>
                        Sort Order: {item.sortOrder}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <p className="text-muted-foreground text-lg mb-4" data-testid="text-no-featured">
                  No featured products configured yet.
                </p>
                <Button 
                  onClick={() => setIsAddDialogOpen(true)}
                  data-testid="button-add-first-featured"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Your First Featured Product
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
