import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { 
  Search, 
  Plus,
  Edit,
  Trash2,
  Copy,
  TrendingUp,
  TrendingDown,
  Percent,
  DollarSign,
  Gift,
  Calendar,
  Users,
  ShoppingCart,
  Tag,
  Clock,
  CheckCircle,
  XCircle
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Discount {
  id: string;
  code: string;
  name: string;
  description: string;
  type: 'percentage' | 'fixed_amount' | 'free_shipping' | 'buy_x_get_y';
  value: number;
  minimumOrderValue?: number;
  maximumDiscountAmount?: number;
  isActive: boolean;
  startDate: string;
  endDate?: string;
  usageLimit?: number;
  usageCount: number;
  perCustomerLimit?: number;
  applicableProducts?: string[];
  applicableCollections?: string[];
  excludedProducts?: string[];
  customerGroups?: string[];
  createdAt: string;
  updatedAt: string;
}

interface DiscountStats {
  totalDiscounts: number;
  activeDiscounts: number;
  totalUsage: number;
  totalSavings: number;
  topPerformingDiscount: string;
  recentUsage: number;
}

export default function AdminDiscountManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [selectedDiscount, setSelectedDiscount] = useState<Discount | null>(null);
  const [showCreateDiscount, setShowCreateDiscount] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch discount statistics
  const { data: stats } = useQuery({
    queryKey: ['/api/admin/discount-stats'],
    queryFn: async () => {
      const response = await fetch('/api/admin/discount-stats');
      if (!response.ok) throw new Error('Failed to fetch discount stats');
      return response.json() as Promise<DiscountStats>;
    },
  });

  // Fetch discounts with search and filters
  const { data: discounts = [], isLoading } = useQuery({
    queryKey: ['/api/admin/discounts', searchTerm, statusFilter, typeFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (statusFilter && statusFilter !== 'all') params.append('status', statusFilter);
      if (typeFilter && typeFilter !== 'all') params.append('type', typeFilter);
      const response = await fetch(`/api/admin/discounts?${params}`);
      if (!response.ok) throw new Error('Failed to fetch discounts');
      return response.json() as Promise<Discount[]>;
    },
  });

  // Create discount mutation
  const createDiscountMutation = useMutation({
    mutationFn: async (discountData: Partial<Discount>) => {
      const response = await fetch('/api/admin/discounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(discountData),
      });
      if (!response.ok) throw new Error('Failed to create discount');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Discount created successfully" });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/discounts'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/discount-stats'] });
      setShowCreateDiscount(false);
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create discount", variant: "destructive" });
    },
  });

  // Update discount mutation
  const updateDiscountMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Discount> }) => {
      const response = await fetch(`/api/admin/discounts/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (!response.ok) throw new Error('Failed to update discount');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Discount updated successfully" });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/discounts'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/discount-stats'] });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update discount", variant: "destructive" });
    },
  });

  // Delete discount mutation
  const deleteDiscountMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/admin/discounts/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete discount');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Discount deleted successfully" });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/discounts'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/discount-stats'] });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete discount", variant: "destructive" });
    },
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-GH', {
      style: 'currency',
      currency: 'GHS',
    }).format(amount);
  };

  const getDiscountTypeIcon = (type: string) => {
    switch (type) {
      case 'percentage':
        return <Percent className="h-4 w-4" />;
      case 'fixed_amount':
        return <DollarSign className="h-4 w-4" />;
      case 'free_shipping':
        return <Gift className="h-4 w-4" />;
      case 'buy_x_get_y':
        return <ShoppingCart className="h-4 w-4" />;
      default:
        return <Tag className="h-4 w-4" />;
    }
  };

  const getDiscountValue = (discount: Discount) => {
    switch (discount.type) {
      case 'percentage':
        return `${discount.value}%`;
      case 'fixed_amount':
        return formatCurrency(discount.value);
      case 'free_shipping':
        return 'Free Shipping';
      case 'buy_x_get_y':
        return `Buy ${discount.value} Get 1 Free`;
      default:
        return discount.value.toString();
    }
  };

  const getStatusBadge = (discount: Discount) => {
    const now = new Date();
    const startDate = new Date(discount.startDate);
    const endDate = discount.endDate ? new Date(discount.endDate) : null;

    if (!discount.isActive) {
      return <Badge variant="secondary"><XCircle className="h-3 w-3 mr-1" />Inactive</Badge>;
    }

    if (now < startDate) {
      return <Badge variant="outline"><Clock className="h-3 w-3 mr-1" />Scheduled</Badge>;
    }

    if (endDate && now > endDate) {
      return <Badge variant="destructive"><XCircle className="h-3 w-3 mr-1" />Expired</Badge>;
    }

    if (discount.usageLimit && discount.usageCount >= discount.usageLimit) {
      return <Badge variant="destructive"><XCircle className="h-3 w-3 mr-1" />Limit Reached</Badge>;
    }

    return <Badge variant="default"><CheckCircle className="h-3 w-3 mr-1" />Active</Badge>;
  };

  const duplicateDiscount = (discount: Discount) => {
    const duplicatedData = {
      ...discount,
      code: `${discount.code}_COPY`,
      name: `${discount.name} (Copy)`,
      usageCount: 0,
      isActive: false,
    };
    delete duplicatedData.id;
    createDiscountMutation.mutate(duplicatedData);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Discount Management</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Create and manage promotional discounts, coupon codes, and special offers
          </p>
        </div>
        <Button onClick={() => setShowCreateDiscount(true)} data-testid="button-create-discount">
          <Plus className="mr-2 h-4 w-4" />
          Create Discount
        </Button>
      </div>

      {/* Discount Stats */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-6 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Discounts</CardTitle>
              <Tag className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="stat-total-discounts">
                {stats.totalDiscounts}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Discounts</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600" data-testid="stat-active-discounts">
                {stats.activeDiscounts}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Usage</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="stat-total-usage">
                {stats.totalUsage}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Savings</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="stat-total-savings">
                {formatCurrency(stats.totalSavings)}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Top Performer</CardTitle>
              <TrendingUp className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-sm font-bold" data-testid="stat-top-discount">
                {stats.topPerformingDiscount || 'N/A'}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Recent Usage</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="stat-recent-usage">
                {stats.recentUsage}
              </div>
              <p className="text-xs text-muted-foreground">Last 7 days</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="search">Search Discounts</Label>
              <div className="relative mt-2">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="search"
                  placeholder="Search by code, name, or description..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                  data-testid="input-search-discounts"
                />
              </div>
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
                  <SelectItem value="expired">Expired</SelectItem>
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="type-filter">Type Filter</Label>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="mt-2" data-testid="select-type-filter">
                  <SelectValue placeholder="All types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All types</SelectItem>
                  <SelectItem value="percentage">Percentage</SelectItem>
                  <SelectItem value="fixed_amount">Fixed Amount</SelectItem>
                  <SelectItem value="free_shipping">Free Shipping</SelectItem>
                  <SelectItem value="buy_x_get_y">Buy X Get Y</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button 
                variant="outline" 
                onClick={() => {
                  setSearchTerm("");
                  setStatusFilter("all");
                  setTypeFilter("all");
                }}
                data-testid="button-clear-filters"
              >
                Clear Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Discounts List */}
      {isLoading ? (
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center justify-between animate-pulse">
                  <div className="space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-32"></div>
                    <div className="h-3 bg-gray-200 rounded w-24"></div>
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
              {discounts.map((discount) => (
                <div key={discount.id} className="border rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2">
                          {getDiscountTypeIcon(discount.type)}
                          <span className="font-semibold" data-testid={`discount-name-${discount.id}`}>
                            {discount.name}
                          </span>
                        </div>
                        {getStatusBadge(discount)}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                        <span className="font-mono bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                          {discount.code}
                        </span>
                        <span>Value: {getDiscountValue(discount)}</span>
                        <span>Used: {discount.usageCount}{discount.usageLimit ? `/${discount.usageLimit}` : ''}</span>
                        <span>
                          {new Date(discount.startDate).toLocaleDateString()}
                          {discount.endDate && ` - ${new Date(discount.endDate).toLocaleDateString()}`}
                        </span>
                      </div>
                      {discount.description && (
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {discount.description}
                        </p>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {/* Toggle Active Status */}
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={discount.isActive}
                          onCheckedChange={(checked) => 
                            updateDiscountMutation.mutate({ 
                              id: discount.id, 
                              updates: { isActive: checked } 
                            })
                          }
                          data-testid={`toggle-active-${discount.id}`}
                        />
                      </div>

                      {/* Duplicate */}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => duplicateDiscount(discount)}
                        data-testid={`button-duplicate-${discount.id}`}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>

                      {/* Edit */}
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => setSelectedDiscount(discount)}
                            data-testid={`button-edit-${discount.id}`}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-4xl">
                          <DialogHeader>
                            <DialogTitle>Edit Discount - {discount.name}</DialogTitle>
                          </DialogHeader>
                          {selectedDiscount && (
                            <DiscountFormModal 
                              discount={selectedDiscount} 
                              onSave={(updates) => 
                                updateDiscountMutation.mutate({ 
                                  id: selectedDiscount.id, 
                                  updates 
                                })
                              }
                            />
                          )}
                        </DialogContent>
                      </Dialog>

                      {/* Delete */}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          if (window.confirm('Are you sure you want to delete this discount?')) {
                            deleteDiscountMutation.mutate(discount.id);
                          }
                        }}
                        data-testid={`button-delete-${discount.id}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}

              {discounts.length === 0 && (
                <div className="text-center py-12">
                  <Tag className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No discounts found</h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    {searchTerm || (statusFilter && statusFilter !== 'all') || (typeFilter && typeFilter !== 'all') 
                      ? "Try adjusting your filters" 
                      : "Create your first discount to start offering promotions to customers"
                    }
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Create Discount Modal */}
      <Dialog open={showCreateDiscount} onOpenChange={setShowCreateDiscount}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Create New Discount</DialogTitle>
          </DialogHeader>
          <DiscountFormModal 
            onSave={(discountData) => createDiscountMutation.mutate(discountData)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Discount Form Modal Component
function DiscountFormModal({ 
  discount, 
  onSave
}: { 
  discount?: Discount; 
  onSave: (data: Partial<Discount>) => void;
}) {
  const [formData, setFormData] = useState({
    code: discount?.code || '',
    name: discount?.name || '',
    description: discount?.description || '',
    type: discount?.type || 'percentage' as 'percentage' | 'fixed_amount' | 'free_shipping' | 'buy_x_get_y',
    value: discount?.value?.toString() || '',
    minimumOrderValue: discount?.minimumOrderValue?.toString() || '',
    maximumDiscountAmount: discount?.maximumDiscountAmount?.toString() || '',
    isActive: discount?.isActive ?? true,
    startDate: discount?.startDate ? discount.startDate.split('T')[0] : new Date().toISOString().split('T')[0],
    endDate: discount?.endDate ? discount.endDate.split('T')[0] : '',
    usageLimit: discount?.usageLimit?.toString() || '',
    perCustomerLimit: discount?.perCustomerLimit?.toString() || '',
  });

  const generateCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setFormData({ ...formData, code: result });
  };

  return (
    <div className="space-y-6">
      {/* Basic Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="discount-code">Discount Code *</Label>
          <div className="flex gap-2 mt-2">
            <Input
              id="discount-code"
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
              placeholder="e.g., SAVE20"
              data-testid="input-discount-code"
            />
            <Button 
              type="button" 
              variant="outline" 
              onClick={generateCode}
              data-testid="button-generate-code"
            >
              Generate
            </Button>
          </div>
        </div>
        <div>
          <Label htmlFor="discount-name">Discount Name *</Label>
          <Input
            id="discount-name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g., 20% Off Summer Sale"
            className="mt-2"
            data-testid="input-discount-name"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Describe this discount..."
          className="mt-2"
          rows={3}
          data-testid="textarea-description"
        />
      </div>

      {/* Discount Type and Value */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="discount-type">Discount Type *</Label>
          <Select 
            value={formData.type} 
            onValueChange={(value: 'percentage' | 'fixed_amount' | 'free_shipping' | 'buy_x_get_y') => 
              setFormData({ ...formData, type: value })
            }
          >
            <SelectTrigger className="mt-2" data-testid="select-discount-type">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="percentage">Percentage Off</SelectItem>
              <SelectItem value="fixed_amount">Fixed Amount Off</SelectItem>
              <SelectItem value="free_shipping">Free Shipping</SelectItem>
              <SelectItem value="buy_x_get_y">Buy X Get Y Free</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="discount-value">
            {formData.type === 'percentage' ? 'Percentage (%)' : 
             formData.type === 'fixed_amount' ? 'Amount (GHS)' :
             formData.type === 'buy_x_get_y' ? 'Quantity to Buy' : 'Value'}
            {formData.type !== 'free_shipping' && ' *'}
          </Label>
          <Input
            id="discount-value"
            type="number"
            value={formData.value}
            onChange={(e) => setFormData({ ...formData, value: e.target.value })}
            placeholder={formData.type === 'percentage' ? '20' : formData.type === 'fixed_amount' ? '10.00' : '2'}
            className="mt-2"
            disabled={formData.type === 'free_shipping'}
            data-testid="input-discount-value"
          />
        </div>
      </div>

      {/* Conditions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="min-order-value">Minimum Order Value (GHS)</Label>
          <Input
            id="min-order-value"
            type="number"
            value={formData.minimumOrderValue}
            onChange={(e) => setFormData({ ...formData, minimumOrderValue: e.target.value })}
            placeholder="0.00"
            className="mt-2"
            data-testid="input-min-order-value"
          />
        </div>
        <div>
          <Label htmlFor="max-discount">Maximum Discount Amount (GHS)</Label>
          <Input
            id="max-discount"
            type="number"
            value={formData.maximumDiscountAmount}
            onChange={(e) => setFormData({ ...formData, maximumDiscountAmount: e.target.value })}
            placeholder="No limit"
            className="mt-2"
            data-testid="input-max-discount"
          />
        </div>
      </div>

      {/* Usage Limits */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="usage-limit">Total Usage Limit</Label>
          <Input
            id="usage-limit"
            type="number"
            value={formData.usageLimit}
            onChange={(e) => setFormData({ ...formData, usageLimit: e.target.value })}
            placeholder="Unlimited"
            className="mt-2"
            data-testid="input-usage-limit"
          />
        </div>
        <div>
          <Label htmlFor="per-customer-limit">Per Customer Limit</Label>
          <Input
            id="per-customer-limit"
            type="number"
            value={formData.perCustomerLimit}
            onChange={(e) => setFormData({ ...formData, perCustomerLimit: e.target.value })}
            placeholder="Unlimited"
            className="mt-2"
            data-testid="input-per-customer-limit"
          />
        </div>
      </div>

      {/* Date Range */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="start-date">Start Date *</Label>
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

      {/* Active Status */}
      <div className="flex items-center space-x-2">
        <Switch
          checked={formData.isActive}
          onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
          data-testid="switch-is-active"
        />
        <Label>Active (customers can use this discount)</Label>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button 
          onClick={() => {
            const data: Partial<Discount> = {
              code: formData.code,
              name: formData.name,
              description: formData.description,
              type: formData.type,
              value: formData.type !== 'free_shipping' ? parseFloat(formData.value) || 0 : 0,
              minimumOrderValue: formData.minimumOrderValue ? parseFloat(formData.minimumOrderValue) : undefined,
              maximumDiscountAmount: formData.maximumDiscountAmount ? parseFloat(formData.maximumDiscountAmount) : undefined,
              isActive: formData.isActive,
              startDate: formData.startDate,
              endDate: formData.endDate || undefined,
              usageLimit: formData.usageLimit ? parseInt(formData.usageLimit) : undefined,
              perCustomerLimit: formData.perCustomerLimit ? parseInt(formData.perCustomerLimit) : undefined,
            };
            onSave(data);
          }}
          disabled={!formData.code || !formData.name || !formData.startDate || (formData.type !== 'free_shipping' && !formData.value)}
          data-testid="button-save-discount"
        >
          {discount ? 'Update Discount' : 'Create Discount'}
        </Button>
      </div>
    </div>
  );
}