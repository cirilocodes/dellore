import { useState, useEffect } from "react";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import { 
  Plus, 
  Edit, 
  Trash2, 
  Package, 
  DollarSign, 
  Ruler, 
  Palette,
  Archive,
  AlertTriangle,
  Check,
  X,
  Copy,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface ProductVariant {
  id: string;
  productId: string;
  size?: string;
  color?: string;
  material?: string;
  sku: string;
  price: string;
  compareAtPrice?: string;
  stockQuantity: number;
  lowStockThreshold: number;
  weight?: string;
  dimensions?: {
    length?: number;
    width?: number;
    height?: number;
  };
  imageUrls?: string[];
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

interface VariantFormData {
  size?: string;
  color?: string;
  material?: string;
  sku?: string;
  price: string;
  compareAtPrice?: string;
  stockQuantity: number;
  lowStockThreshold: number;
  weight?: string;
  dimensions?: {
    length?: number;
    width?: number;
    height?: number;
  };
  isActive: boolean;
}

interface VariantManagerProps {
  productId: string;
  productName: string;
  basePrice: number;
}

export default function VariantManager({ productId, productName, basePrice }: VariantManagerProps) {
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingVariant, setEditingVariant] = useState<ProductVariant | null>(null);
  const [formData, setFormData] = useState<VariantFormData>({
    price: basePrice.toString(),
    stockQuantity: 0,
    lowStockThreshold: 5,
    isActive: true,
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch variants for this product
  const { data: variants = [], isLoading } = useQuery<ProductVariant[]>({
    queryKey: [`/api/admin/products/${productId}/variants`],
  });

  // Create variant mutation
  const createVariantMutation = useMutation({
    mutationFn: async (variantData: VariantFormData) => {
      await apiRequest("POST", `/api/admin/products/${productId}/variants`, variantData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/admin/products/${productId}/variants`] });
      toast({
        title: "Variant created",
        description: "Product variant has been created successfully",
      });
      setShowCreateDialog(false);
      resetForm();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create variant",
        variant: "destructive",
      });
    },
  });

  // Update variant mutation
  const updateVariantMutation = useMutation({
    mutationFn: async ({ variantId, variantData }: { variantId: string; variantData: Partial<VariantFormData> }) => {
      await apiRequest("PUT", `/api/admin/products/${productId}/variants/${variantId}`, variantData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/admin/products/${productId}/variants`] });
      toast({
        title: "Variant updated",
        description: "Product variant has been updated successfully",
      });
      setEditingVariant(null);
      resetForm();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update variant",
        variant: "destructive",
      });
    },
  });

  // Delete variant mutation
  const deleteVariantMutation = useMutation({
    mutationFn: async (variantId: string) => {
      await apiRequest("DELETE", `/api/admin/products/${productId}/variants/${variantId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/admin/products/${productId}/variants`] });
      toast({
        title: "Variant deleted",
        description: "Product variant has been deleted successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete variant",
        variant: "destructive",
      });
    },
  });

  // Bulk update variants mutation
  const bulkUpdateMutation = useMutation({
    mutationFn: async (updates: { variantId: string; data: Partial<VariantFormData> }[]) => {
      await apiRequest("POST", `/api/admin/products/${productId}/variants/bulk-update`, { updates });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/admin/products/${productId}/variants`] });
      toast({
        title: "Variants updated",
        description: "Product variants have been updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update variants",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setFormData({
      price: basePrice.toString(),
      stockQuantity: 0,
      lowStockThreshold: 5,
      isActive: true,
    });
  };

  const handleEditVariant = (variant: ProductVariant) => {
    setEditingVariant(variant);
    setFormData({
      size: variant.size || "",
      color: variant.color || "",
      material: variant.material || "",
      sku: variant.sku,
      price: variant.price,
      compareAtPrice: variant.compareAtPrice || "",
      stockQuantity: variant.stockQuantity,
      lowStockThreshold: variant.lowStockThreshold,
      weight: variant.weight || "",
      dimensions: variant.dimensions || {},
      isActive: variant.isActive,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingVariant) {
      updateVariantMutation.mutate({
        variantId: editingVariant.id,
        variantData: formData,
      });
    } else {
      createVariantMutation.mutate(formData);
    }
  };

  const handleToggleActive = (variantId: string, isActive: boolean) => {
    updateVariantMutation.mutate({
      variantId,
      variantData: { isActive },
    });
  };

  const handleDuplicateVariant = (variant: ProductVariant) => {
    setFormData({
      size: variant.size || "",
      color: variant.color || "",
      material: variant.material || "",
      price: variant.price,
      compareAtPrice: variant.compareAtPrice || "",
      stockQuantity: 0, // Reset stock for new variant
      lowStockThreshold: variant.lowStockThreshold,
      weight: variant.weight || "",
      dimensions: variant.dimensions || {},
      isActive: true,
    });
    setShowCreateDialog(true);
  };

  const generateSKU = () => {
    const productCode = productName.substring(0, 3).toUpperCase();
    const sizeCode = formData.size ? formData.size.substring(0, 2).toUpperCase() : 'NS';
    const colorCode = formData.color ? formData.color.substring(0, 2).toUpperCase() : 'NC';
    const randomCode = Math.random().toString(36).substring(2, 5).toUpperCase();
    return `${productCode}-${sizeCode}${colorCode}-${randomCode}`;
  };

  const getStockStatus = (variant: ProductVariant) => {
    if (variant.stockQuantity === 0) {
      return { status: 'out-of-stock', color: 'destructive', text: 'Out of Stock' };
    } else if (variant.stockQuantity <= variant.lowStockThreshold) {
      return { status: 'low-stock', color: 'warning', text: 'Low Stock' };
    } else {
      return { status: 'in-stock', color: 'success', text: 'In Stock' };
    }
  };

  const getTotalStock = () => {
    return variants.reduce((total, variant) => total + variant.stockQuantity, 0);
  };

  const getTotalValue = () => {
    return variants.reduce((total, variant) => {
      return total + (parseFloat(variant.price) * variant.stockQuantity);
    }, 0);
  };

  return (
    <div className="space-y-6">
      {/* Header with Summary Stats */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Product Variants</h3>
          <p className="text-sm text-muted-foreground">
            Manage sizes, colors, and pricing for "{productName}"
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Total Stock</p>
            <p className="text-lg font-semibold">{getTotalStock()}</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Total Value</p>
            <p className="text-lg font-semibold">₵{getTotalValue().toFixed(2)}</p>
          </div>
          <Button onClick={() => setShowCreateDialog(true)} data-testid="button-add-variant">
            <Plus className="h-4 w-4 mr-2" />
            Add Variant
          </Button>
        </div>
      </div>

      {/* Quick Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Package className="h-4 w-4 text-blue-500" />
              <div>
                <p className="text-sm text-muted-foreground">Total Variants</p>
                <p className="text-xl font-semibold">{variants.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Check className="h-4 w-4 text-green-500" />
              <div>
                <p className="text-sm text-muted-foreground">Active</p>
                <p className="text-xl font-semibold">{variants.filter(v => v.isActive).length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="h-4 w-4 text-yellow-500" />
              <div>
                <p className="text-sm text-muted-foreground">Low Stock</p>
                <p className="text-xl font-semibold">
                  {variants.filter(v => v.stockQuantity <= v.lowStockThreshold && v.stockQuantity > 0).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <X className="h-4 w-4 text-red-500" />
              <div>
                <p className="text-sm text-muted-foreground">Out of Stock</p>
                <p className="text-xl font-semibold">
                  {variants.filter(v => v.stockQuantity === 0).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Variants Table */}
      <Card>
        <CardHeader>
          <CardTitle>Variants List</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <div className="text-muted-foreground">Loading variants...</div>
            </div>
          ) : variants.length === 0 ? (
            <div className="text-center py-8">
              <Package className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-semibold mb-2">No variants yet</h3>
              <p className="text-muted-foreground mb-4">
                Create variants to offer different sizes, colors, or materials
              </p>
              <Button onClick={() => setShowCreateDialog(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create First Variant
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>SKU</TableHead>
                    <TableHead>Attributes</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Stock</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {variants.map((variant) => {
                    const stockStatus = getStockStatus(variant);
                    return (
                      <TableRow key={variant.id}>
                        <TableCell className="font-mono text-sm">{variant.sku}</TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {variant.size && (
                              <Badge variant="outline" className="text-xs">
                                <Ruler className="h-3 w-3 mr-1" />
                                {variant.size}
                              </Badge>
                            )}
                            {variant.color && (
                              <Badge variant="outline" className="text-xs">
                                <Palette className="h-3 w-3 mr-1" />
                                {variant.color}
                              </Badge>
                            )}
                            {variant.material && (
                              <Badge variant="outline" className="text-xs">
                                {variant.material}
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <span className="font-semibold">₵{variant.price}</span>
                            {variant.compareAtPrice && (
                              <span className="text-sm text-muted-foreground line-through ml-2">
                                ₵{variant.compareAtPrice}
                              </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold">{variant.stockQuantity}</span>
                              <Badge variant={stockStatus.color as any} className="text-xs">
                                {stockStatus.text}
                              </Badge>
                            </div>
                            {variant.stockQuantity <= variant.lowStockThreshold && variant.stockQuantity > 0 && (
                              <p className="text-xs text-yellow-600">
                                Below threshold ({variant.lowStockThreshold})
                              </p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Switch
                              checked={variant.isActive}
                              onCheckedChange={(checked) => handleToggleActive(variant.id, checked)}
                              data-testid={`switch-variant-active-${variant.id}`}
                            />
                            {variant.isActive ? (
                              <Eye className="h-4 w-4 text-green-500" />
                            ) : (
                              <EyeOff className="h-4 w-4 text-gray-400" />
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEditVariant(variant)}
                              data-testid={`button-edit-variant-${variant.id}`}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDuplicateVariant(variant)}
                              data-testid={`button-duplicate-variant-${variant.id}`}
                            >
                              <Copy className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                if (confirm("Are you sure you want to delete this variant?")) {
                                  deleteVariantMutation.mutate(variant.id);
                                }
                              }}
                              data-testid={`button-delete-variant-${variant.id}`}
                            >
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create/Edit Variant Dialog */}
      <Dialog open={showCreateDialog || !!editingVariant} onOpenChange={(open) => {
        if (!open) {
          setShowCreateDialog(false);
          setEditingVariant(null);
          resetForm();
        }
      }}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingVariant ? "Edit Variant" : "Create New Variant"}
            </DialogTitle>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Variant Attributes */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="size">Size</Label>
                <Input
                  id="size"
                  value={formData.size || ""}
                  onChange={(e) => setFormData({ ...formData, size: e.target.value })}
                  placeholder="e.g., XS, S, M, L, XL"
                  data-testid="input-variant-size"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="color">Color</Label>
                <Input
                  id="color"
                  value={formData.color || ""}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  placeholder="e.g., Black, White, Navy"
                  data-testid="input-variant-color"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="material">Material</Label>
                <Input
                  id="material"
                  value={formData.material || ""}
                  onChange={(e) => setFormData({ ...formData, material: e.target.value })}
                  placeholder="e.g., Cotton, Silk, Wool"
                  data-testid="input-variant-material"
                />
              </div>
            </div>

            {/* SKU */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="sku">SKU (Stock Keeping Unit)</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setFormData({ ...formData, sku: generateSKU() })}
                  data-testid="button-generate-sku"
                >
                  Generate SKU
                </Button>
              </div>
              <Input
                id="sku"
                value={formData.sku || ""}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                placeholder="e.g., PROD-ABC123"
                data-testid="input-variant-sku"
              />
            </div>

            {/* Pricing */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="price">Price (₵) *</Label>
                <Input
                  id="price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  placeholder="0.00"
                  data-testid="input-variant-price"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="compareAtPrice">Compare At Price (₵)</Label>
                <Input
                  id="compareAtPrice"
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.compareAtPrice || ""}
                  onChange={(e) => setFormData({ ...formData, compareAtPrice: e.target.value })}
                  placeholder="0.00"
                  data-testid="input-variant-compare-price"
                />
              </div>
            </div>

            {/* Inventory */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="stockQuantity">Stock Quantity *</Label>
                <Input
                  id="stockQuantity"
                  type="number"
                  min="0"
                  value={formData.stockQuantity}
                  onChange={(e) => setFormData({ ...formData, stockQuantity: parseInt(e.target.value) || 0 })}
                  placeholder="0"
                  data-testid="input-variant-stock"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="lowStockThreshold">Low Stock Alert Threshold</Label>
                <Input
                  id="lowStockThreshold"
                  type="number"
                  min="0"
                  value={formData.lowStockThreshold}
                  onChange={(e) => setFormData({ ...formData, lowStockThreshold: parseInt(e.target.value) || 0 })}
                  placeholder="5"
                  data-testid="input-variant-threshold"
                />
              </div>
            </div>

            {/* Physical Properties */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="weight">Weight (kg)</Label>
                <Input
                  id="weight"
                  type="number"
                  min="0"
                  step="0.001"
                  value={formData.weight || ""}
                  onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                  placeholder="0.000"
                  data-testid="input-variant-weight"
                />
              </div>
              
              <div className="space-y-2">
                <Label>Dimensions (cm)</Label>
                <div className="grid grid-cols-3 gap-2">
                  <Input
                    type="number"
                    min="0"
                    step="0.1"
                    value={formData.dimensions?.length || ""}
                    onChange={(e) => setFormData({
                      ...formData,
                      dimensions: {
                        ...formData.dimensions,
                        length: parseFloat(e.target.value) || undefined
                      }
                    })}
                    placeholder="Length"
                    data-testid="input-variant-length"
                  />
                  <Input
                    type="number"
                    min="0"
                    step="0.1"
                    value={formData.dimensions?.width || ""}
                    onChange={(e) => setFormData({
                      ...formData,
                      dimensions: {
                        ...formData.dimensions,
                        width: parseFloat(e.target.value) || undefined
                      }
                    })}
                    placeholder="Width"
                    data-testid="input-variant-width"
                  />
                  <Input
                    type="number"
                    min="0"
                    step="0.1"
                    value={formData.dimensions?.height || ""}
                    onChange={(e) => setFormData({
                      ...formData,
                      dimensions: {
                        ...formData.dimensions,
                        height: parseFloat(e.target.value) || undefined
                      }
                    })}
                    placeholder="Height"
                    data-testid="input-variant-height"
                  />
                </div>
              </div>
            </div>

            {/* Active Status */}
            <div className="flex items-center space-x-2">
              <Switch
                id="isActive"
                checked={formData.isActive}
                onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                data-testid="switch-variant-active"
              />
              <Label htmlFor="isActive">Active (visible to customers)</Label>
            </div>

            {/* Form Actions */}
            <div className="flex justify-end space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowCreateDialog(false);
                  setEditingVariant(null);
                  resetForm();
                }}
                data-testid="button-cancel-variant"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createVariantMutation.isPending || updateVariantMutation.isPending}
                data-testid="button-save-variant"
              >
                {createVariantMutation.isPending || updateVariantMutation.isPending ? (
                  "Saving..."
                ) : editingVariant ? (
                  "Update Variant"
                ) : (
                  "Create Variant"
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}