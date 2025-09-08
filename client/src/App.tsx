import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Switch, Route } from "wouter";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/toaster";
import { queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";

import Home from "@/pages/home";
import Landing from "@/pages/landing";
import AuthPage from "@/pages/auth";
import WishlistPage from "@/pages/wishlist";
import CartPage from "@/pages/cart";
import AdminDashboard from "@/pages/admin/Dashboard";
import AdminFeaturedProducts from "@/pages/admin/featured-products";
import AddProductPage from "@/pages/admin/add-product";
import SimpleAddProductPage from "@/pages/admin/simple-add-product";
import AddFromInventoryPage from "@/pages/admin/add-from-inventory";
import AdminInventoryPage from "@/pages/admin/inventory";
import ProductDraftsPage from "@/pages/admin/product-drafts";
import AdminProductValidationPage from "@/pages/admin-product-validation";
import AdminVariantsPage from "@/pages/admin-variants";
import AdminFinancePage from "@/pages/admin-finance";
import AdminProductManagement from "@/pages/admin/ProductManagement";
import AdminOrderManagement from "@/pages/admin/OrderManagement";
import AdminCustomerManagement from "@/pages/admin/CustomerManagement";
import AdminInventoryManagement from "@/pages/admin/InventoryManagement";
import AdminDiscountManagement from "@/pages/admin/DiscountManagement";
import AdminFeaturedProductsManagement from "@/pages/admin/FeaturedProductsManagement";
import AdminFinancialReporting from "@/pages/admin/FinancialReporting";
import AdminContentManagement from "@/pages/admin/ContentManagement";
import AdminReviewsPage from "@/pages/admin/reviews";
import CheckoutPage from "@/pages/checkout";
import Collections from "@/pages/collections/index";
import ProductPage from "@/pages/collections/product";
import Account from "@/pages/account";
import CapsuleCollections from "@/pages/signature/capsule-collections";
import DesignerPicks from "@/pages/signature/designer-picks";
import SeasonalHighlights from "@/pages/signature/seasonal-highlights";
import NotFound from "@/pages/not-found";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {isLoading || !isAuthenticated ? (
        <>
          <Route path="/" component={Landing} />
          <Route path="/auth" component={AuthPage} />
        </>
      ) : (
        <>
          <Route path="/" component={Home} />
          <Route path="/account" component={Account} />
        </>
      )}
      
      <Route path="/wishlist" component={WishlistPage} />
      <Route path="/cart" component={CartPage} />
      <Route path="/checkout" component={CheckoutPage} />
      <Route path="/collections" component={Collections} />
      <Route path="/collections/:slug" component={ProductPage} />
      <Route path="/collections/signature/capsule-collections" component={CapsuleCollections} />
      <Route path="/collections/signature/designer-picks" component={DesignerPicks} />
      <Route path="/collections/signature/seasonal-highlights" component={SeasonalHighlights} />
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/featured-products" component={AdminFeaturedProducts} />
      <Route path="/admin/products" component={AdminProductManagement} />
      <Route path="/admin/orders" component={AdminOrderManagement} />
      <Route path="/admin/customers" component={AdminCustomerManagement} />
      <Route path="/admin/inventory" component={AdminInventoryManagement} />
      <Route path="/admin/discounts" component={AdminDiscountManagement} />
      <Route path="/admin/featured-products-management" component={AdminFeaturedProductsManagement} />
      <Route path="/admin/financial-reporting" component={AdminFinancialReporting} />
      <Route path="/admin/content-management" component={AdminContentManagement} />
      <Route path="/admin/reviews" component={AdminReviewsPage} />
      <Route path="/admin/add-product" component={AddProductPage} />
      <Route path="/admin/simple-add-product" component={SimpleAddProductPage} />
      <Route path="/admin/add-from-inventory" component={AddFromInventoryPage} />
      <Route path="/admin/inventory" component={AdminInventoryPage} />
      <Route path="/admin/product-drafts" component={ProductDraftsPage} />
      <Route path="/admin/products/validation" component={AdminProductValidationPage} />
      <Route path="/admin/products/variants" component={AdminVariantsPage} />
      <Route path="/admin/finance" component={AdminFinancePage} />
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <Router />
        <Toaster />
      </ThemeProvider>
    </QueryClientProvider>
  );
}
