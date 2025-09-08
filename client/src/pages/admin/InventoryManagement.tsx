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
import { 
  Search, 
  Package,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Edit,
  Plus,
  Minus,
  Download,
  RefreshCw,
  Warehouse,
  Activity
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface InventoryItem {
  id: string;
  productName: string;
  variantName?: string;
  sku: string;
  currentStock: number;
  minimumStock: number;
  maximumStock: number;
  unitCost: number;
  totalValue: number;
  status: 'in_stock' | 'low_stock' | 'out_of_stock' | 'overstocked';
  location?: string;
  supplier?: string;
  lastStockUpdate: string;
  notes?: string;
}

interface StockMovement {
  id: string;
  productName: string;
  variantName?: string;
  type: 'in' | 'out' | 'adjustment';
  quantity: number;
  reason: string;
  createdAt: string;
  userId: string;
  userName: string;
}

interface InventoryStats {
  totalProducts: number;
  totalValue: number;
  lowStockItems: number;
  outOfStockItems: number;
  overstockedItems: number;
}

export default function AdminInventoryManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [stockAdjustment, setStockAdjustment] = useState({
    type: 'adjustment' as 'in' | 'out' | 'adjustment',
    quantity: '',
    reason: '',
  });
  const [showStockAdjustment, setShowStockAdjustment] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch inventory statistics
  const { data: stats } = useQuery({
    queryKey: ['/api/admin/inventory-stats'],
    queryFn: async () => {
      const response = await fetch('/api/admin/inventory-stats');
      if (!response.ok) throw new Error('Failed to fetch inventory stats');
      return response.json() as Promise<InventoryStats>;
    },
  });

  // Fetch inventory items with search and filters
  const { data: inventoryItems = [], isLoading } = useQuery({
    queryKey: ['/api/admin/inventory', searchTerm, statusFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (statusFilter && statusFilter !== 'all') params.append('status', statusFilter);
      const response = await fetch(`/api/admin/inventory?${params}`);
      if (!response.ok) throw new Error('Failed to fetch inventory');
      return response.json() as Promise<InventoryItem[]>;
    },
  });

  // Fetch recent stock movements
  const { data: stockMovements = [] } = useQuery({
    queryKey: ['/api/admin/stock-movements'],
    queryFn: async () => {
      const response = await fetch('/api/admin/stock-movements?limit=20');
      if (!response.ok) throw new Error('Failed to fetch stock movements');
      return response.json() as Promise<StockMovement[]>;
    },
  });

  // Update stock levels mutation
  const updateStockMutation = useMutation({
    mutationFn: async ({ 
      itemId, 
      type, 
      quantity, 
      reason,
      minimumStock,
      maximumStock,
      location,
      supplier,
      notes
    }: { 
      itemId: string;
      type?: 'in' | 'out' | 'adjustment';
      quantity?: number;
      reason?: string;
      minimumStock?: number;
      maximumStock?: number;
      location?: string;
      supplier?: string;
      notes?: string;
    }) => {
      const response = await fetch(`/api/admin/inventory/${itemId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          type, 
          quantity, 
          reason,
          minimumStock,
          maximumStock,
          location,
          supplier,
          notes
        }),
      });
      if (!response.ok) throw new Error('Failed to update inventory');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Inventory updated successfully" });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/inventory'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/inventory-stats'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stock-movements'] });
      setShowStockAdjustment(false);
      setStockAdjustment({ type: 'adjustment', quantity: '', reason: '' });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update inventory", variant: "destructive" });
    },
  });

  // Bulk import inventory mutation
  const bulkImportMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      const response = await fetch('/api/admin/inventory/bulk-import', {
        method: 'POST',
        body: formData,
      });
      if (!response.ok) throw new Error('Failed to import inventory');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Inventory imported successfully" });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/inventory'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/inventory-stats'] });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to import inventory", variant: "destructive" });
    },
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-GH', {
      style: 'currency',
      currency: 'GHS',
    }).format(amount);
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      in_stock: { variant: "default" as const, label: "In Stock", icon: Package },
      low_stock: { variant: "secondary" as const, label: "Low Stock", icon: AlertTriangle },
      out_of_stock: { variant: "destructive" as const, label: "Out of Stock", icon: AlertTriangle },
      overstocked: { variant: "outline" as const, label: "Overstocked", icon: TrendingUp },
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.in_stock;
    const Icon = config.icon;
    
    return (
      <Badge variant={config.variant} className="flex items-center gap-1">
        <Icon className="h-3 w-3" />
        {config.label}
      </Badge>
    );
  };

  const exportInventory = () => {
    // Create CSV content
    const headers = ['SKU', 'Product', 'Variant', 'Current Stock', 'Min Stock', 'Max Stock', 'Unit Cost', 'Total Value', 'Status', 'Location', 'Supplier'];
    const csvContent = [
      headers.join(','),
      ...inventoryItems.map(item => [
        item.sku,
        item.productName,
        item.variantName || '',
        item.currentStock,
        item.minimumStock,
        item.maximumStock,
        item.unitCost,
        item.totalValue,
        item.status,
        item.location || '',
        item.supplier || ''
      ].join(','))
    ].join('\n');

    // Download CSV
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `inventory-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);

    toast({ title: "Success", description: "Inventory exported successfully" });
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      bulkImportMutation.mutate(file);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Inventory Management</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Track stock levels, manage inventory, and monitor product availability
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="file"
            accept=".csv"
            onChange={handleFileUpload}
            className="hidden"
            id="bulk-import"
          />
          <label htmlFor="bulk-import">
            <Button variant="outline" asChild data-testid="button-bulk-import">
              <span className="cursor-pointer">
                <Plus className="mr-2 h-4 w-4" />
                Bulk Import
              </span>
            </Button>
          </label>
          <Button onClick={exportInventory} variant="outline" data-testid="button-export-inventory">
            <Download className="mr-2 h-4 w-4" />
            Export Inventory
          </Button>
        </div>
      </div>

      {/* Inventory Stats */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Products</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="stat-total-products">
                {stats.totalProducts}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Value</CardTitle>
              <Warehouse className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="stat-total-value">
                {formatCurrency(stats.totalValue)}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Low Stock</CardTitle>
              <AlertTriangle className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600" data-testid="stat-low-stock">
                {stats.lowStockItems}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Out of Stock</CardTitle>
              <AlertTriangle className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600" data-testid="stat-out-of-stock">
                {stats.outOfStockItems}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Overstocked</CardTitle>
              <TrendingUp className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600" data-testid="stat-overstocked">
                {stats.overstockedItems}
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
              <Label htmlFor="search">Search Inventory</Label>
              <div className="relative mt-2">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="search"
                  placeholder="Search by product name, SKU, or variant..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                  data-testid="input-search-inventory"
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
                  <SelectItem value="in_stock">In Stock</SelectItem>
                  <SelectItem value="low_stock">Low Stock</SelectItem>
                  <SelectItem value="out_of_stock">Out of Stock</SelectItem>
                  <SelectItem value="overstocked">Overstocked</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div></div>
            <div className="flex items-end">
              <Button 
                variant="outline" 
                onClick={() => {
                  setSearchTerm("");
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

      {/* Inventory List */}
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
              {inventoryItems.map((item) => (
                <div key={item.id} className="border rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-3">
                        <span className="font-semibold" data-testid={`item-name-${item.id}`}>
                          {item.productName}
                          {item.variantName && (
                            <span className="text-sm text-gray-500 font-normal">
                              ({item.variantName})
                            </span>
                          )}
                        </span>
                        {getStatusBadge(item.status)}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                        <span>SKU: {item.sku}</span>
                        <span>Stock: {item.currentStock}</span>
                        <span>Min: {item.minimumStock}</span>
                        <span>Max: {item.maximumStock}</span>
                        {item.location && <span>Location: {item.location}</span>}
                        {item.supplier && <span>Supplier: {item.supplier}</span>}
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <p className="font-semibold">{formatCurrency(item.totalValue)}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {formatCurrency(item.unitCost)} per unit
                      </p>
                      <p className="text-xs text-gray-500">
                        Updated: {new Date(item.lastStockUpdate).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Quick Stock Adjustment */}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedItem(item);
                          setShowStockAdjustment(true);
                        }}
                        data-testid={`button-adjust-stock-${item.id}`}
                      >
                        <RefreshCw className="h-4 w-4" />
                      </Button>

                      {/* Edit Item */}
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => setSelectedItem(item)}
                            data-testid={`button-edit-${item.id}`}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                          <DialogHeader>
                            <DialogTitle>Edit Inventory Item - {item.productName}</DialogTitle>
                          </DialogHeader>
                          {selectedItem && (
                            <InventoryEditModal 
                              item={selectedItem} 
                              onUpdate={(updates) => 
                                updateStockMutation.mutate({ 
                                  itemId: selectedItem.id, 
                                  ...updates 
                                })
                              }
                            />
                          )}
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                </div>
              ))}

              {inventoryItems.length === 0 && (
                <div className="text-center py-12">
                  <Package className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No inventory items found</h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    {searchTerm || (statusFilter && statusFilter !== 'all') ? "Try adjusting your filters" : "Inventory items will appear here once products are added"}
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Stock Movements */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Recent Stock Movements
          </CardTitle>
        </CardHeader>
        <CardContent>
          {stockMovements.length > 0 ? (
            <div className="space-y-3">
              {stockMovements.map((movement) => (
                <div key={movement.id} className="flex justify-between items-center p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">
                      {movement.productName}
                      {movement.variantName && (
                        <span className="text-sm text-gray-500 font-normal">
                          ({movement.variantName})
                        </span>
                      )}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {movement.reason} • by {movement.userName}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(movement.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-2">
                      {movement.type === 'in' ? (
                        <TrendingUp className="h-4 w-4 text-green-600" />
                      ) : movement.type === 'out' ? (
                        <TrendingDown className="h-4 w-4 text-red-600" />
                      ) : (
                        <RefreshCw className="h-4 w-4 text-blue-600" />
                      )}
                      <span className={`font-semibold ${
                        movement.type === 'in' ? 'text-green-600' : 
                        movement.type === 'out' ? 'text-red-600' : 
                        'text-blue-600'
                      }`}>
                        {movement.type === 'in' ? '+' : movement.type === 'out' ? '-' : '±'}{movement.quantity}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center py-8 text-gray-500 dark:text-gray-400">
              No stock movements yet
            </p>
          )}
        </CardContent>
      </Card>

      {/* Stock Adjustment Modal */}
      <Dialog open={showStockAdjustment} onOpenChange={setShowStockAdjustment}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Adjust Stock - {selectedItem?.productName}
              {selectedItem?.variantName && ` (${selectedItem.variantName})`}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Current Stock: {selectedItem?.currentStock}</Label>
            </div>
            <div>
              <Label htmlFor="movement-type">Movement Type</Label>
              <Select 
                value={stockAdjustment.type} 
                onValueChange={(value: 'in' | 'out' | 'adjustment') => 
                  setStockAdjustment({ ...stockAdjustment, type: value })
                }
              >
                <SelectTrigger data-testid="select-movement-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="in">Stock In</SelectItem>
                  <SelectItem value="out">Stock Out</SelectItem>
                  <SelectItem value="adjustment">Adjustment</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="quantity">Quantity</Label>
              <Input
                id="quantity"
                type="number"
                value={stockAdjustment.quantity}
                onChange={(e) => setStockAdjustment({ ...stockAdjustment, quantity: e.target.value })}
                placeholder="Enter quantity..."
                data-testid="input-quantity"
              />
            </div>
            <div>
              <Label htmlFor="reason">Reason</Label>
              <Textarea
                id="reason"
                value={stockAdjustment.reason}
                onChange={(e) => setStockAdjustment({ ...stockAdjustment, reason: e.target.value })}
                placeholder="Reason for stock movement..."
                data-testid="textarea-reason"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button 
                variant="outline" 
                onClick={() => setShowStockAdjustment(false)}
                data-testid="button-cancel-adjustment"
              >
                Cancel
              </Button>
              <Button 
                onClick={() => {
                  if (selectedItem && stockAdjustment.quantity && stockAdjustment.reason) {
                    updateStockMutation.mutate({
                      itemId: selectedItem.id,
                      type: stockAdjustment.type,
                      quantity: parseInt(stockAdjustment.quantity),
                      reason: stockAdjustment.reason,
                    });
                  }
                }}
                disabled={!stockAdjustment.quantity || !stockAdjustment.reason}
                data-testid="button-confirm-adjustment"
              >
                Update Stock
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Inventory Edit Modal Component
function InventoryEditModal({ 
  item, 
  onUpdate
}: { 
  item: InventoryItem; 
  onUpdate: (updates: any) => void;
}) {
  const [formData, setFormData] = useState({
    minimumStock: item.minimumStock.toString(),
    maximumStock: item.maximumStock.toString(),
    location: item.location || '',
    supplier: item.supplier || '',
    notes: item.notes || '',
  });

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="min-stock">Minimum Stock</Label>
          <Input
            id="min-stock"
            type="number"
            value={formData.minimumStock}
            onChange={(e) => setFormData({ ...formData, minimumStock: e.target.value })}
            data-testid="input-min-stock"
          />
        </div>
        <div>
          <Label htmlFor="max-stock">Maximum Stock</Label>
          <Input
            id="max-stock"
            type="number"
            value={formData.maximumStock}
            onChange={(e) => setFormData({ ...formData, maximumStock: e.target.value })}
            data-testid="input-max-stock"
          />
        </div>
      </div>
      
      <div>
        <Label htmlFor="location">Location</Label>
        <Input
          id="location"
          value={formData.location}
          onChange={(e) => setFormData({ ...formData, location: e.target.value })}
          placeholder="e.g., Warehouse A, Shelf B2"
          data-testid="input-location"
        />
      </div>
      
      <div>
        <Label htmlFor="supplier">Supplier</Label>
        <Input
          id="supplier"
          value={formData.supplier}
          onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
          placeholder="Supplier name"
          data-testid="input-supplier"
        />
      </div>
      
      <div>
        <Label htmlFor="notes">Notes</Label>
        <Textarea
          id="notes"
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          placeholder="Additional notes about this item..."
          rows={3}
          data-testid="textarea-notes"
        />
      </div>

      <div className="flex justify-end gap-2">
        <Button 
          onClick={() => {
            onUpdate({
              minimumStock: parseInt(formData.minimumStock) || 0,
              maximumStock: parseInt(formData.maximumStock) || 0,
              location: formData.location,
              supplier: formData.supplier,
              notes: formData.notes,
            });
          }}
          data-testid="button-save-item"
        >
          Save Changes
        </Button>
      </div>
    </div>
  );
}