import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { formatPrice } from "@shared/pricing";
import { ShoppingCart, CreditCard, Truck, Shield, ChevronRight } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

interface CartItem {
  id: string;
  productId: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    basePrice: string;
    images: string[];
  };
}

interface CheckoutFormProps {
  onPaymentInitialized?: (paymentUrl: string) => void;
}

export function CheckoutForm({ onPaymentInitialized }: CheckoutFormProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [shippingAddress, setShippingAddress] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    postalCode: "",
    country: "Ghana",
  });
  
  const [billingSameAsShipping, setBillingSameAsShipping] = useState(true);
  const [billingAddress, setBillingAddress] = useState(shippingAddress);

  // Fetch cart items
  const { data: cart, isLoading: cartLoading } = useQuery<{ items: CartItem[] }>({
    queryKey: ["/api/cart"],
  });

  // Calculate totals
  const subtotal = cart?.items.reduce((sum, item) => {
    return sum + (parseFloat(item.product.basePrice) * item.quantity);
  }, 0) || 0;

  const shipping = 0; // Free shipping
  const tax = subtotal * 0.125; // 12.5% VAT
  const total = subtotal + shipping + tax;

  // Initialize payment mutation
  const initializePaymentMutation = useMutation({
    mutationFn: async (paymentData: {
      cartItems: { productId: string; quantity: number }[];
      totalAmount: number;
      shippingAddress: typeof shippingAddress;
      billingAddress: typeof billingAddress;
    }) => {
      const res = await apiRequest("POST", "/api/payments/initialize", paymentData);
      return await res.json();
    },
    onSuccess: (data) => {
      if (data.paymentUrl) {
        // Redirect to Paystack checkout
        window.location.href = data.paymentUrl;
        onPaymentInitialized?.(data.paymentUrl);
      }
    },
    onError: (error: any) => {
      toast({
        title: "Payment Error",
        description: error.message || "Failed to initialize payment",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please log in to continue with checkout",
        variant: "destructive",
      });
      return;
    }

    if (!cart?.items.length) {
      toast({
        title: "Cart Empty",
        description: "Add items to your cart before checkout",
        variant: "destructive",
      });
      return;
    }

    // Validate required fields
    if (!shippingAddress.firstName || !shippingAddress.lastName || !shippingAddress.email || !shippingAddress.address) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required shipping details",
        variant: "destructive",
      });
      return;
    }

    const cartItems = cart.items.map(item => ({
      productId: item.productId,
      quantity: item.quantity,
    }));

    const finalBillingAddress = billingSameAsShipping ? shippingAddress : billingAddress;

    initializePaymentMutation.mutate({
      cartItems,
      totalAmount: total,
      shippingAddress,
      billingAddress: finalBillingAddress,
    });
  };

  if (cartLoading) {
    return <div className="text-center py-8">Loading cart...</div>;
  }

  if (!cart?.items.length) {
    return (
      <div className="text-center py-8">
        <ShoppingCart className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
        <h2 className="text-2xl font-semibold mb-2">Your cart is empty</h2>
        <p className="text-muted-foreground mb-4">Add some items to your cart to continue</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Checkout Form */}
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Truck className="w-5 h-5 mr-2" />
              Shipping Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="firstName">First Name *</Label>
                  <Input
                    id="firstName"
                    value={shippingAddress.firstName}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, firstName: e.target.value })}
                    required
                    data-testid="input-first-name"
                  />
                </div>
                <div>
                  <Label htmlFor="lastName">Last Name *</Label>
                  <Input
                    id="lastName"
                    value={shippingAddress.lastName}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, lastName: e.target.value })}
                    required
                    data-testid="input-last-name"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={shippingAddress.email}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, email: e.target.value })}
                    required
                    data-testid="input-email"
                  />
                </div>
                <div>
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    value={shippingAddress.phone}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, phone: e.target.value })}
                    data-testid="input-phone"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="address">Address *</Label>
                <Input
                  id="address"
                  value={shippingAddress.address}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, address: e.target.value })}
                  required
                  data-testid="input-address"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    value={shippingAddress.city}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                    data-testid="input-city"
                  />
                </div>
                <div>
                  <Label htmlFor="state">State/Region</Label>
                  <Input
                    id="state"
                    value={shippingAddress.state}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, state: e.target.value })}
                    data-testid="input-state"
                  />
                </div>
                <div>
                  <Label htmlFor="postalCode">Postal Code</Label>
                  <Input
                    id="postalCode"
                    value={shippingAddress.postalCode}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, postalCode: e.target.value })}
                    data-testid="input-postal-code"
                  />
                </div>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <CreditCard className="w-5 h-5 mr-2" />
              Payment Method
            </CardTitle>
            <CardDescription>
              Secure payment powered by Paystack
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-4 p-4 border rounded-lg">
              <Shield className="w-8 h-8 text-green-600" />
              <div>
                <p className="font-medium">Paystack Secure Payment</p>
                <p className="text-sm text-muted-foreground">
                  Pay securely with card, mobile money, or bank transfer
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Order Summary */}
      <div>
        <Card className="sticky top-6">
          <CardHeader>
            <CardTitle>Order Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Cart Items */}
            <div className="space-y-3">
              {cart.items.map((item) => (
                <div key={item.id} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gray-100 rounded flex-shrink-0 flex items-center justify-center">
                      {item.product.images?.[0] ? (
                        <img 
                          src={item.product.images[0]} 
                          alt={item.product.name}
                          className="w-full h-full object-cover rounded"
                        />
                      ) : (
                        <ShoppingCart className="w-6 h-6 text-muted-foreground" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-sm truncate">{item.product.name}</p>
                      <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                    </div>
                  </div>
                  <p className="font-medium">
                    {formatPrice(parseFloat(item.product.basePrice) * item.quantity)}
                  </p>
                </div>
              ))}
            </div>

            <Separator />

            {/* Order Totals */}
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span data-testid="text-subtotal">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="text-green-600">Free</span>
              </div>
              <div className="flex justify-between">
                <span>Tax (VAT)</span>
                <span>{formatPrice(tax)}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-lg font-semibold">
                <span>Total</span>
                <span data-testid="text-total">{formatPrice(total)}</span>
              </div>
            </div>

            {/* Checkout Button */}
            <Button
              onClick={handleSubmit}
              disabled={initializePaymentMutation.isPending || !user}
              className="w-full"
              size="lg"
              data-testid="button-checkout"
            >
              {initializePaymentMutation.isPending ? (
                "Processing..."
              ) : (
                <>
                  Complete Payment
                  <ChevronRight className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>

            {!user && (
              <p className="text-sm text-muted-foreground text-center">
                Please log in to continue with checkout
              </p>
            )}

            {/* Security Notice */}
            <div className="flex items-center space-x-2 text-xs text-muted-foreground">
              <Shield className="w-4 h-4" />
              <span>Your payment information is encrypted and secure</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}