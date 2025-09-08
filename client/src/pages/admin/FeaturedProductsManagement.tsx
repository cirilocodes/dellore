import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { 
  Search, 
  Plus,
  Edit,
  Trash2,
  Star,
  ArrowUp,
  ArrowDown,
  Eye,
  TrendingUp,
  Sparkles,
  Crown,
  Target,
  Award,
  Zap,
  Heart,
  Grid3X3,
  MoveUp,
  MoveDown
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface FeaturedProduct {
  id: string;
  productId: string;
  productName: string;
  productImage: string;
  productPrice: number;
  category: 'hero' | 'trending' | 'new_arrivals' | 'bestsellers' | 'recommended' | 'sale';
  priority: number;
  isActive: boolean;
  startDate?: string;
  endDate?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  status: string;
}

interface FeaturedStats {
  totalFeatured: number;
  activeFeatured: number;
  heroProducts: number;
  trendingProducts: number;
  newArrivalProducts: number;
  bestsellerProducts: number;
}

export default function AdminFeaturedProductsManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedProduct, setSelectedProduct] = useState<FeaturedProduct | null>(null);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch featured products statistics
  const { data: stats } = useQuery({
    queryKey: ['/api/admin/featured-stats'],
    queryFn: async () => {
      const response = await fetch('/api/admin/featured-stats');
      if (!response.ok) throw new Error('Failed to fetch featured stats');
      return response.json() as Promise<FeaturedStats>;
    },
  });

  // Fetch featured products with search and filters
  const { data: featuredProducts = [], isLoading } = useQuery({
    queryKey: ['/api/admin/featured-products', searchTerm, categoryFilter, statusFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (categoryFilter && categoryFilter !== 'all') params.append('category', categoryFilter);
      if (statusFilter && statusFilter !== 'all') params.append('status', statusFilter);
      const response = await fetch(`/api/admin/featured-products?${params}`);
      if (!response.ok) throw new Error('Failed to fetch featured products');
      return response.json() as Promise<FeaturedProduct[]>;
    },
  });

  // Fetch available products for adding
  const { data: availableProducts = [] } = useQuery({
    queryKey: ['/api/admin/products-available'],
    queryFn: async () => {
      const response = await fetch('/api/admin/products-available');
      if (!response.ok) throw new Error('Failed to fetch available products');
      return response.json() as Promise<Product[]>;
    },
    enabled: showAddProduct,
  });

  // Add featured product mutation
  const addFeaturedMutation = useMutation({
    mutationFn: async (featuredData: Partial<FeaturedProduct>) => {
      const response = await fetch('/api/admin/featured-products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(featuredData),
      });
      if (!response.ok) throw new Error('Failed to add featured product');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Product added to featured successfully" });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/featured-products'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/featured-stats'] });
      setShowAddProduct(false);
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to add featured product", variant: "destructive" });
    },
  });

  // Update featured product mutation
  const updateFeaturedMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<FeaturedProduct> }) => {
      const response = await fetch(`/api/admin/featured-products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (!response.ok) throw new Error('Failed to update featured product');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Featured product updated successfully" });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/featured-products'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/featured-stats'] });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update featured product", variant: "destructive" });
    },
  });

  // Remove featured product mutation
  const removeFeaturedMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/admin/featured-products/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to remove featured product');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Product removed from featured successfully" });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/featured-products'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/featured-stats'] });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to remove featured product", variant: "destructive" });
    },
  });

  // Reorder featured products mutation
  const reorderMutation = useMutation({
    mutationFn: async ({ id, direction }: { id: string; direction: 'up' | 'down' }) => {
      const response = await fetch(`/api/admin/featured-products/${id}/reorder`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ direction }),
      });
      if (!response.ok) throw new Error('Failed to reorder featured product');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Featured products reordered successfully" });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/featured-products'] });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to reorder featured products", variant: "destructive" });
    },
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-GH', {
      style: 'currency',
      currency: 'GHS',
    }).format(amount);
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'hero':
        return <Crown className="h-4 w-4" />;
      case 'trending':
        return <TrendingUp className="h-4 w-4" />;
      case 'new_arrivals':
        return <Sparkles className="h-4 w-4" />;
      case 'bestsellers':
        return <Award className="h-4 w-4" />;
      case 'recommended':
        return <Target className="h-4 w-4" />;
      case 'sale':
        return <Zap className="h-4 w-4" />;
      default:
        return <Star className="h-4 w-4" />;
    }
  };

  const getCategoryBadge = (category: string) => {
    const categoryConfig = {
      hero: { variant: "default" as const, label: "Hero", color: "text-purple-600" },
      trending: { variant: "secondary" as const, label: "Trending", color: "text-blue-600" },
      new_arrivals: { variant: "outline" as const, label: "New Arrivals", color: "text-green-600" },
      bestsellers: { variant: "default" as const, label: "Bestsellers", color: "text-yellow-600" },
      recommended: { variant: "secondary" as const, label: "Recommended", color: "text-indigo-600" },
      sale: { variant: "destructive" as const, label: "Sale", color: "text-red-600" },
    };

    const config = categoryConfig[category as keyof typeof categoryConfig] || categoryConfig.hero;
    
    return (
      <Badge variant={config.variant} className="flex items-center gap-1">
        {getCategoryIcon(category)}
        {config.label}
      </Badge>
    );
  };

  const getStatusBadge = (product: FeaturedProduct) => {
    if (!product.isActive) {
      return <Badge variant="secondary">Inactive</Badge>;
    }

    const now = new Date();
    const startDate = product.startDate ? new Date(product.startDate) : null;
    const endDate = product.endDate ? new Date(product.endDate) : null;

    if (startDate && now < startDate) {
      return <Badge variant="outline">Scheduled</Badge>;
    }

    if (endDate && now > endDate) {
      return <Badge variant="destructive">Expired</Badge>;
    }

    return <Badge variant="default">Active</Badge>;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Featured Products Management</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage featured products, categories, and display priorities
          </p>
        </div>
        <Button onClick={() => setShowAddProduct(true)} data-testid="button-add-featured">
          <Plus className="mr-2 h-4 w-4" />
          Add Featured Product
        </Button>
      </div>

      {/* Featured Stats */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-6 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Featured</CardTitle>
              <Star className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="stat-total-featured">
                {stats.totalFeatured}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Featured</CardTitle>
              <Eye className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600" data-testid="stat-active-featured">
                {stats.activeFeatured}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Hero Products</CardTitle>
              <Crown className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600" data-testid="stat-hero-products">
                {stats.heroProducts}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Trending</CardTitle>
              <TrendingUp className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600" data-testid="stat-trending-products">
                {stats.trendingProducts}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">New Arrivals</CardTitle>
              <Sparkles className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600" data-testid="stat-new-arrivals">
                {stats.newArrivalProducts}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Bestsellers</CardTitle>
              <Award className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600" data-testid="stat-bestsellers">
                {stats.bestsellerProducts}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="search">Search Featured Products</Label>
              <div className="relative mt-2">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="search"
                  placeholder="Search by product name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                  data-testid="input-search-featured"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="category-filter">Category Filter</Label>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="mt-2" data-testid="select-category-filter">
                  <SelectValue placeholder="All categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All categories</SelectItem>
                  <SelectItem value="hero">Hero</SelectItem>
                  <SelectItem value="trending">Trending</SelectItem>
                  <SelectItem value="new_arrivals">New Arrivals</SelectItem>
                  <SelectItem value="bestsellers">Bestsellers</SelectItem>
                  <SelectItem value="recommended">Recommended</SelectItem>
                  <SelectItem value="sale">Sale</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="status-filter">Status Filter</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="mt-2" data-testid="select-status-filter">
                  <SelectValue placeholder="All statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All statuses</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                  <SelectItem value="expired">Expired</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button 
                variant="outline" 
                onClick={() => {
                  setSearchTerm("");
                  setCategoryFilter("all");
                  setStatusFilter("all");
                }}
                data-testid="button-clear-filters"
              >
                Clear Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Featured Products List */}
      {isLoading ? (
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center justify-between animate-pulse">
                  <div className="flex items-center space-x-4">
                    <div className="h-16 w-16 bg-gray-200 rounded"></div>
                    <div className="space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-32"></div>
                      <div className="h-3 bg-gray-200 rounded w-24"></div>
                    </div>
                  </div>
                  <div className="h-6 bg-gray-200 rounded w-16"></div>
                  <div className="h-8 bg-gray-200 rounded w-20"></div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-4">
              {featuredProducts
                .sort((a, b) => a.priority - b.priority)
                .map((product, index) => (
                <div key={product.id} className="border rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="relative">
                        <img
                          src={product.productImage || "/placeholder-product.jpg"}
                          alt={product.productName}
                          className="h-16 w-16 object-cover rounded-lg"
                        />
                        <div className="absolute -top-2 -left-2 bg-blue-600 text-white text-xs rounded-full h-6 w-6 flex items-center justify-center">
                          {product.priority}
                        </div>
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-3">
                          <span className="font-semibold" data-testid={`product-name-${product.id}`}>
                            {product.productName}
                          </span>
                          {getCategoryBadge(product.category)}
                          {getStatusBadge(product)}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                          <span className="font-semibold">{formatCurrency(product.productPrice)}</span>
                          <span>Priority: {product.priority}</span>
                          {product.startDate && (
                            <span>
                              From: {new Date(product.startDate).toLocaleDateString()}
                            </span>
                          )}
                          {product.endDate && (
                            <span>
                              Until: {new Date(product.endDate).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                        {product.notes && (
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {product.notes}
                          </p>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {/* Reorder buttons */}
                      <div className="flex flex-col gap-1">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => reorderMutation.mutate({ id: product.id, direction: 'up' })}
                          disabled={index === 0}
                          data-testid={`button-move-up-${product.id}`}
                        >
                          <ArrowUp className="h-3 w-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => reorderMutation.mutate({ id: product.id, direction: 'down' })}
                          disabled={index === featuredProducts.length - 1}
                          data-testid={`button-move-down-${product.id}`}
                        >
                          <ArrowDown className="h-3 w-3" />
                        </Button>
                      </div>

                      {/* Toggle Active Status */}
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={product.isActive}
                          onCheckedChange={(checked) => 
                            updateFeaturedMutation.mutate({ 
                              id: product.id, 
                              updates: { isActive: checked } 
                            })
                          }
                          data-testid={`toggle-active-${product.id}`}
                        />
                      </div>

                      {/* Edit */}
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => setSelectedProduct(product)}
                            data-testid={`button-edit-${product.id}`}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                          <DialogHeader>
                            <DialogTitle>Edit Featured Product - {product.productName}</DialogTitle>
                          </DialogHeader>
                          {selectedProduct && (
                            <FeaturedProductEditModal 
                              product={selectedProduct} 
                              onSave={(updates) => 
                                updateFeaturedMutation.mutate({ 
                                  id: selectedProduct.id, 
                                  updates 
                                })
                              }
                            />
                          )}
                        </DialogContent>
                      </Dialog>

                      {/* Remove */}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          if (window.confirm('Are you sure you want to remove this product from featured?')) {
                            removeFeaturedMutation.mutate(product.id);
                          }
                        }}
                        data-testid={`button-remove-${product.id}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}

              {featuredProducts.length === 0 && (
                <div className="text-center py-12">
                  <Star className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No featured products found</h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    {searchTerm || (categoryFilter && categoryFilter !== 'all') || (statusFilter && statusFilter !== 'all') 
                      ? "Try adjusting your filters" 
                      : "Add products to featured sections to boost their visibility"
                    }
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Add Featured Product Modal */}
      <Dialog open={showAddProduct} onOpenChange={setShowAddProduct}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add Product to Featured</DialogTitle>
          </DialogHeader>
          <AddFeaturedProductModal 
            availableProducts={availableProducts}
            onSave={(featuredData) => addFeaturedMutation.mutate(featuredData)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Add Featured Product Modal Component
function AddFeaturedProductModal({ 
  availableProducts, 
  onSave
}: { 
  availableProducts: Product[]; 
  onSave: (data: Partial<FeaturedProduct>) => void;
}) {
  const [formData, setFormData] = useState({
    productId: '',
    category: 'trending' as 'hero' | 'trending' | 'new_arrivals' | 'bestsellers' | 'recommended' | 'sale',
    priority: '1',
    isActive: true,
    startDate: '',
    endDate: '',
    notes: '',
  });

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="product-select">Select Product *</Label>
        <Select value={formData.productId} onValueChange={(value) => setFormData({ ...formData, productId: value })}>
          <SelectTrigger className="mt-2" data-testid="select-product">
            <SelectValue placeholder="Choose a product" />
          </SelectTrigger>
          <SelectContent>
            {availableProducts.map((product) => (
              <SelectItem key={product.id} value={product.id}>
                {product.name} - {new Intl.NumberFormat('en-GH', { style: 'currency', currency: 'GHS' }).format(product.price)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="category-select">Category *</Label>
          <Select 
            value={formData.category} 
            onValueChange={(value: 'hero' | 'trending' | 'new_arrivals' | 'bestsellers' | 'recommended' | 'sale') => 
              setFormData({ ...formData, category: value })
            }
          >
            <SelectTrigger className="mt-2" data-testid="select-category">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="hero">Hero</SelectItem>
              <SelectItem value="trending">Trending</SelectItem>
              <SelectItem value="new_arrivals">New Arrivals</SelectItem>
              <SelectItem value="bestsellers">Bestsellers</SelectItem>
              <SelectItem value="recommended">Recommended</SelectItem>
              <SelectItem value="sale">Sale</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="priority">Priority (1 = highest)</Label>
          <Input
            id="priority"
            type="number"
            min="1"
            value={formData.priority}
            onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
            className="mt-2"
            data-testid="input-priority"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="start-date">Start Date</Label>
          <Input
            id="start-date"
            type="date"
            value={formData.startDate}
            onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
            className="mt-2"
            data-testid="input-start-date"
          />
        </div>
        <div>
          <Label htmlFor="end-date">End Date</Label>
          <Input
            id="end-date"
            type="date"
            value={formData.endDate}
            onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
            className="mt-2"
            data-testid="input-end-date"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="notes">Notes</Label>
        <Input
          id="notes"
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          placeholder="Additional notes..."
          className="mt-2"
          data-testid="input-notes"
        />
      </div>

      <div className="flex items-center space-x-2">
        <Switch
          checked={formData.isActive}
          onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
          data-testid="switch-is-active"
        />
        <Label>Active (show on website)</Label>
      </div>

      <div className="flex justify-end">
        <Button 
          onClick={() => {
            const data: Partial<FeaturedProduct> = {
              productId: formData.productId,
              category: formData.category,
              priority: parseInt(formData.priority) || 1,
              isActive: formData.isActive,
              startDate: formData.startDate || undefined,
              endDate: formData.endDate || undefined,
              notes: formData.notes || undefined,
            };
            onSave(data);
          }}
          disabled={!formData.productId}
          data-testid="button-save-featured"
        >
          Add to Featured
        </Button>
      </div>
    </div>
  );
}

// Featured Product Edit Modal Component
function FeaturedProductEditModal({ 
  product, 
  onSave
}: { 
  product: FeaturedProduct; 
  onSave: (updates: Partial<FeaturedProduct>) => void;
}) {
  const [formData, setFormData] = useState({
    category: product.category,
    priority: product.priority.toString(),
    isActive: product.isActive,
    startDate: product.startDate ? product.startDate.split('T')[0] : '',
    endDate: product.endDate ? product.endDate.split('T')[0] : '',
    notes: product.notes || '',
  });

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="edit-category">Category *</Label>
          <Select 
            value={formData.category} 
            onValueChange={(value: 'hero' | 'trending' | 'new_arrivals' | 'bestsellers' | 'recommended' | 'sale') => 
              setFormData({ ...formData, category: value })
            }
          >
            <SelectTrigger className="mt-2" data-testid="edit-select-category">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="hero">Hero</SelectItem>
              <SelectItem value="trending">Trending</SelectItem>
              <SelectItem value="new_arrivals">New Arrivals</SelectItem>
              <SelectItem value="bestsellers">Bestsellers</SelectItem>
              <SelectItem value="recommended">Recommended</SelectItem>
              <SelectItem value="sale">Sale</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="edit-priority">Priority (1 = highest)</Label>
          <Input
            id="edit-priority"
            type="number"
            min="1"
            value={formData.priority}
            onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
            className="mt-2"
            data-testid="edit-input-priority"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="edit-start-date">Start Date</Label>
          <Input
            id="edit-start-date"
            type="date"
            value={formData.startDate}
            onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
            className="mt-2"
            data-testid="edit-input-start-date"
          />
        </div>
        <div>
          <Label htmlFor="edit-end-date">End Date</Label>
          <Input
            id="edit-end-date"
            type="date"
            value={formData.endDate}
            onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
            className="mt-2"
            data-testid="edit-input-end-date"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="edit-notes">Notes</Label>
        <Input
          id="edit-notes"
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          placeholder="Additional notes..."
          className="mt-2"
          data-testid="edit-input-notes"
        />
      </div>

      <div className="flex items-center space-x-2">
        <Switch
          checked={formData.isActive}
          onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
          data-testid="edit-switch-is-active"
        />
        <Label>Active (show on website)</Label>
      </div>

      <div className="flex justify-end">
        <Button 
          onClick={() => {
            const updates: Partial<FeaturedProduct> = {
              category: formData.category,
              priority: parseInt(formData.priority) || 1,
              isActive: formData.isActive,
              startDate: formData.startDate || undefined,
              endDate: formData.endDate || undefined,
              notes: formData.notes || undefined,
            };
            onSave(updates);
          }}
          data-testid="button-update-featured"
        >
          Update Featured Product
        </Button>
      </div>
    </div>
  );
}