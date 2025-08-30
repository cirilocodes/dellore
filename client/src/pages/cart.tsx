import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Navigation } from "@/components/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { apiRequest } from "@/lib/queryClient";
import { ShoppingCart, Minus, Plus, Trash2, ArrowLeft, Heart } from "lucide-react";

interface CartItem {
  id: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    slug: string;
    basePrice: string;
    imageUrls: string[] | null;
  };
}

interface Cart {
  id: string;
  items: CartItem[];
}

export default function CartPage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: cart, isLoading: cartLoading } = useQuery<Cart>({
    queryKey: ["/api/cart"],
  });

  const updateQuantityMutation = useMutation({
    mutationFn: async ({ itemId, quantity }: { itemId: string; quantity: number }) => {
      await apiRequest("PUT", `/api/cart/items/${itemId}`, { quantity });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update quantity",
        variant: "destructive",
      });
    },
  });

  const removeItemMutation = useMutation({
    mutationFn: async (itemId: string) => {
      await apiRequest("DELETE", `/api/cart/items/${itemId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      toast({
        title: "Item removed",
        description: "Item has been removed from your cart",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to remove item",
        variant: "destructive",
      });
    },
  });

  const clearCartMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", "/api/cart/clear");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      toast({
        title: "Cart cleared",
        description: "All items have been removed from your cart",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to clear cart",
        variant: "destructive",
      });
    },
  });

  const addToWishlistMutation = useMutation({
    mutationFn: async (productId: string) => {
      await apiRequest("POST", "/api/wishlist", { productId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wishlist"] });
      toast({
        title: "Added to wishlist",
        description: "Item has been saved to your wishlist",
      });
    },
    onError: (error: any) => {
      if (error.message?.includes("already exists")) {
        toast({
          title: "Already in wishlist",
          description: "This item is already in your wishlist",
        });
      } else {
        toast({
          title: "Error",
          description: error.message || "Failed to add to wishlist",
          variant: "destructive",
        });
      }
    },
  });

  const formatPrice = (price: string) => {
    return `₵${parseFloat(price).toFixed(2)}`;
  };

  const calculateSubtotal = () => {
    if (!cart?.items) return 0;
    return cart.items.reduce((total, item) => {
      return total + (parseFloat(item.product.basePrice) * item.quantity);
    }, 0);
  };

  const subtotal = calculateSubtotal();
  const shipping = subtotal > 200 ? 0 : 25; // Free shipping over ₵200
  const total = subtotal + shipping;

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin h-8 w-8 border-2 border-accent border-t-transparent rounded-full"></div>
      </div>
    );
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
              <h1 className="text-3xl font-display font-light" data-testid="text-cart-title">
                Shopping Cart
              </h1>
              <p className="text-muted-foreground mt-1" data-testid="text-cart-subtitle">
                {cart?.items?.length || 0} {(cart?.items?.length || 0) === 1 ? 'item' : 'items'} in your cart
              </p>
            </div>
          </div>
        </div>

        {cartLoading ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="p-4">
                  <div className="animate-pulse flex gap-4">
                    <div className="w-24 h-24 bg-muted rounded"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-muted rounded w-3/4"></div>
                      <div className="h-4 bg-muted rounded w-1/2"></div>
                      <div className="h-4 bg-muted rounded w-1/4"></div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
            <div className="space-y-4">
              <Card className="p-4">
                <div className="animate-pulse space-y-2">
                  <div className="h-4 bg-muted rounded"></div>
                  <div className="h-4 bg-muted rounded"></div>
                  <div className="h-8 bg-muted rounded"></div>
                </div>
              </Card>
            </div>
          </div>
        ) : cart?.items && cart.items.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-medium" data-testid="text-cart-items-title">
                  Cart Items
                </h2>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => clearCartMutation.mutate()}
                  disabled={clearCartMutation.isPending}
                  data-testid="button-clear-cart"
                >
                  Clear Cart
                </Button>
              </div>

              {cart.items.map((item) => (
                <Card key={item.id} className="p-4" data-testid={`cart-item-${item.product.id}`}>
                  <div className="flex gap-4">
                    <Link href={`/collections/${item.product.slug}`}>
                      <div className="w-24 h-24 rounded overflow-hidden flex-shrink-0">
                        {item.product.imageUrls && item.product.imageUrls.length > 0 ? (
                          <img
                            src={item.product.imageUrls[0]}
                            alt={item.product.name}
                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-200"
                            data-testid={`img-cart-product-${item.product.id}`}
                          />
                        ) : (
                          <div className="w-full h-full bg-muted flex items-center justify-center">
                            <ShoppingCart className="w-8 h-8 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                    </Link>

                    <div className="flex-1 min-w-0">
                      <Link href={`/collections/${item.product.slug}`}>
                        <h3 
                          className="font-medium hover:text-accent transition-colors cursor-pointer" 
                          data-testid={`text-cart-product-name-${item.product.id}`}
                        >
                          {item.product.name}
                        </h3>
                      </Link>
                      <p className="text-lg font-semibold mt-1" data-testid={`text-cart-product-price-${item.product.id}`}>
                        {formatPrice(item.product.basePrice)}
                      </p>

                      <div className="flex items-center gap-4 mt-4">
                        {/* Quantity Controls */}
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => {
                              const newQuantity = Math.max(1, item.quantity - 1);
                              updateQuantityMutation.mutate({ itemId: item.id, quantity: newQuantity });
                            }}
                            disabled={item.quantity <= 1 || updateQuantityMutation.isPending}
                            data-testid={`button-decrease-quantity-${item.product.id}`}
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          
                          <Input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(e) => {
                              const newQuantity = Math.max(1, parseInt(e.target.value) || 1);
                              updateQuantityMutation.mutate({ itemId: item.id, quantity: newQuantity });
                            }}
                            className="w-16 h-8 text-center"
                            data-testid={`input-quantity-${item.product.id}`}
                          />
                          
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => {
                              updateQuantityMutation.mutate({ itemId: item.id, quantity: item.quantity + 1 });
                            }}
                            disabled={updateQuantityMutation.isPending}
                            data-testid={`button-increase-quantity-${item.product.id}`}
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-2">
                          {isAuthenticated && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => addToWishlistMutation.mutate(item.product.id)}
                              disabled={addToWishlistMutation.isPending}
                              data-testid={`button-save-for-later-${item.product.id}`}
                            >
                              <Heart className="w-4 h-4 mr-1" />
                              Save for Later
                            </Button>
                          )}
                          
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeItemMutation.mutate(item.id)}
                            disabled={removeItemMutation.isPending}
                            data-testid={`button-remove-item-${item.product.id}`}
                          >
                            <Trash2 className="w-4 h-4 mr-1" />
                            Remove
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            {/* Order Summary */}
            <div className="space-y-4">
              <Card className="p-6">
                <h2 className="text-xl font-medium mb-4" data-testid="text-order-summary-title">
                  Order Summary
                </h2>
                
                <div className="space-y-2">
                  <div className="flex justify-between" data-testid="text-subtotal">
                    <span>Subtotal</span>
                    <span>{formatPrice(subtotal.toString())}</span>
                  </div>
                  
                  <div className="flex justify-between" data-testid="text-shipping">
                    <span>Shipping</span>
                    <span>{shipping === 0 ? "Free" : formatPrice(shipping.toString())}</span>
                  </div>
                  
                  {subtotal > 200 && (
                    <p className="text-sm text-green-600 font-medium" data-testid="text-free-shipping">
                      🎉 You qualify for free shipping!
                    </p>
                  )}
                  
                  <Separator />
                  
                  <div className="flex justify-between text-lg font-semibold" data-testid="text-total">
                    <span>Total</span>
                    <span>{formatPrice(total.toString())}</span>
                  </div>
                </div>
                
                <Button 
                  className="w-full mt-6" 
                  size="lg"
                  asChild
                  data-testid="button-checkout"
                >
                  <Link href="/checkout">
                    Proceed to Checkout
                  </Link>
                </Button>
                
                <Button 
                  variant="ghost" 
                  className="w-full mt-2"
                  asChild
                  data-testid="button-continue-shopping"
                >
                  <Link href="/collections">
                    Continue Shopping
                  </Link>
                </Button>
              </Card>
            </div>
          </div>
        ) : (
          <div className="text-center py-16">
            <ShoppingCart className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-2xl font-medium mb-2" data-testid="text-empty-cart-title">
              Your cart is empty
            </h2>
            <p className="text-muted-foreground mb-6" data-testid="text-empty-cart-description">
              Looks like you haven't added anything to your cart yet
            </p>
            <Button asChild data-testid="button-start-shopping">
              <Link href="/collections">
                Start Shopping
              </Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}