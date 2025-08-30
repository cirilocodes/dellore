import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { ArrowLeft, CheckCircle, XCircle, Clock } from "lucide-react";
import { Navigation } from "@/components/navigation";
import { useAuth } from "@/hooks/useAuth";

export default function CheckoutPage() {
  const [, setLocation] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [paymentReference, setPaymentReference] = useState<string | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<'pending' | 'success' | 'failed' | null>(null);

  // Get URL params for payment callback
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const reference = urlParams.get('payment_reference');
    const status = urlParams.get('payment_status');

    if (reference && status === 'callback') {
      setPaymentReference(reference);
      setPaymentStatus('pending');
      // Clean URL
      window.history.replaceState({}, document.title, '/checkout');
    }
  }, []);

  // Verify payment when reference is available
  const verifyPaymentMutation = useMutation({
    mutationFn: async (reference: string) => {
      const res = await apiRequest("POST", "/api/payments/verify", { reference });
      return await res.json();
    },
    onSuccess: (data) => {
      if (data.status === 'success') {
        setPaymentStatus('success');
        toast({
          title: "Payment Successful!",
          description: `Your order has been confirmed. Order ID: ${data.order.orderNumber}`,
        });
      } else {
        setPaymentStatus('failed');
        toast({
          title: "Payment Failed",
          description: data.message || "Payment was not successful",
          variant: "destructive",
        });
      }
    },
    onError: (error: any) => {
      setPaymentStatus('failed');
      toast({
        title: "Payment Verification Failed",
        description: error.message || "Failed to verify payment",
        variant: "destructive",
      });
    },
  });

  // Auto-verify payment when reference is set
  useEffect(() => {
    if (paymentReference && paymentStatus === 'pending') {
      verifyPaymentMutation.mutate(paymentReference);
    }
  }, [paymentReference, paymentStatus]);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      toast({
        title: "Login Required",
        description: "Please log in to access checkout",
        variant: "destructive",
      });
      setLocation('/auth');
    }
  }, [isAuthenticated, setLocation]);

  if (!isAuthenticated) {
    return null; // Will redirect
  }

  // Show payment status if we're processing a callback
  if (paymentReference) {
    return (
      <div>
        <Navigation />
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-2xl mx-auto">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  {paymentStatus === 'success' && (
                    <>
                      <CheckCircle className="w-6 h-6 text-green-600 mr-2" />
                      Payment Successful
                    </>
                  )}
                  {paymentStatus === 'failed' && (
                    <>
                      <XCircle className="w-6 h-6 text-red-600 mr-2" />
                      Payment Failed
                    </>
                  )}
                  {paymentStatus === 'pending' && (
                    <>
                      <Clock className="w-6 h-6 text-blue-600 mr-2" />
                      Verifying Payment
                    </>
                  )}
                </CardTitle>
                <CardDescription>
                  Payment Reference: {paymentReference}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {paymentStatus === 'success' && (
                  <div className="text-center space-y-4">
                    <p className="text-green-600">Your order has been confirmed and is being processed.</p>
                    <div className="flex gap-4 justify-center">
                      <Button asChild>
                        <Link href="/account">View Orders</Link>
                      </Button>
                      <Button variant="outline" asChild>
                        <Link href="/">Continue Shopping</Link>
                      </Button>
                    </div>
                  </div>
                )}

                {paymentStatus === 'failed' && (
                  <div className="text-center space-y-4">
                    <p className="text-red-600">
                      Your payment could not be processed. Please try again or contact support.
                    </p>
                    <div className="flex gap-4 justify-center">
                      <Button asChild>
                        <Link href="/checkout">Try Again</Link>
                      </Button>
                      <Button variant="outline" asChild>
                        <Link href="/cart">Back to Cart</Link>
                      </Button>
                    </div>
                  </div>
                )}

                {paymentStatus === 'pending' && (
                  <div className="text-center space-y-4">
                    <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto" />
                    <p>Verifying your payment, please wait...</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Navigation />
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <Button variant="ghost" asChild className="mb-4" data-testid="link-back-to-cart">
            <Link href="/cart">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Cart
            </Link>
          </Button>
          <h1 className="text-3xl font-bold">Checkout</h1>
          <p className="text-muted-foreground">Complete your order with secure payment</p>
        </div>

        <CheckoutForm 
          onPaymentInitialized={(paymentUrl) => {
            // Payment URL will redirect to Paystack automatically
            console.log("Payment initialized:", paymentUrl);
          }}
        />
      </div>
    </div>
  );
}