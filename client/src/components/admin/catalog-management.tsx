import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import {
  Package,
  Plus,
  Edit,
  Eye,
  Trash2,
  Settings,
  CheckCircle,
  Clock,
  AlertTriangle,
  DollarSign,
  Calculator,
  Workflow,
  Tag,
  Upload,
  Save,
  ArrowRight
} from "lucide-react";

interface Product {
  id: string;
  name: string;
  slug: string;
  description?: string;
  status: 'draft' | 'ready' | 'published';
  basePrice: string;
  imageUrls: string[] | null;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}

interface Variant {
  id: string;
  productId: string;
  sku: string;
  size?: string;
  color?: string;
  price: string;
  compareAtPrice?: string;
  stockQuantity: number;
  createdAt: string;
  updatedAt: string;
}

interface Collection {
  id: string;
  name: string;
  slug: string;
  description?: string;
}

interface CostBreakdown {
  variantId: string;
  variantSku: string;
  costs: {
    supplierCost: number;
    fxRate: number;
    shippingCost: number;
    dutiesTaxes: number;
    handlingFees: number;
    miscCosts: number;
    landedCost: number;
  };
  pricing: {
    method: string;
    value: number;
    roundingRule: string;
    suggestedPrice: number;
    actualPrice: number;
    margin: number;
    profit: number;
  };
  approval: {
    requiresApproval: boolean;
    lastPriceChange?: number;
    approvedBy?: string;
    approvedAt?: string;
  };
}

interface ProductFormData {
  name: string;
  slug: string;
  description: string;
  collectionId: string;
}

interface VariantFormData {
  size: string;
  color: string;
  price: string;
  compareAtPrice: string;
  stockQuantity: number;
}

interface CostingFormData {
  supplierCost: string;
  supplierCurrency: string;
  fxRate: string;
  shippingCost: string;
  dutiesTaxes: string;
  handlingFees: string;
  miscCosts: string;
  pricingMethod: 'multiplier' | 'margin' | 'fixed';
  pricingValue: string;
  roundingRule: 'none' | 'nearest_99' | 'nearest_95' | 'nearest_50';
}

export function CatalogManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(null);
  const [showProductDialog, setShowProductDialog] = useState(false);
  const [showVariantDialog, setShowVariantDialog] = useState(false);
  const [showCostingDialog, setShowCostingDialog] = useState(false);
  const [activeTab, setActiveTab] = useState("products");

  // Form states
  const [productForm, setProductForm] = useState<ProductFormData>({
    name: "",
    slug: "",
    description: "",
    collectionId: ""
  });

  const [variantForm, setVariantForm] = useState<VariantFormData>({
    size: "",
    color: "",
    price: "",
    compareAtPrice: "",
    stockQuantity: 0
  });

  const [costingForm, setCostingForm] = useState<CostingFormData>({
    supplierCost: "",
    supplierCurrency: "USD",
    fxRate: "1.0",
    shippingCost: "",
    dutiesTaxes: "",
    handlingFees: "",
    miscCosts: "",
    pricingMethod: "multiplier",
    pricingValue: "2.0",
    roundingRule: "nearest_99"
  });

  // Data fetching
  const { data: products = [], isLoading: productsLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const { data: collections = [] } = useQuery<Collection[]>({
    queryKey: ["/api/collections"],
  });

  const { data: variants = [], isLoading: variantsLoading } = useQuery<Variant[]>({
    queryKey: ["/api/variants", selectedProduct?.id],
    enabled: !!selectedProduct?.id,
  });

  const { data: costBreakdown } = useQuery<CostBreakdown>({
    queryKey: ["/api/admin/variants", selectedVariant?.id, "cost-breakdown"],
    enabled: !!selectedVariant?.id,
  });

  // Mutations
  const createProductMutation = useMutation({
    mutationFn: async (data: ProductFormData) => {
      return await apiRequest("POST", "/api/products", {
        ...data,
        basePrice: "0",
        status: "draft"
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      setShowProductDialog(false);
      setProductForm({ name: "", slug: "", description: "", collectionId: "" });
      toast({ title: "Success", description: "Product created successfully" });
    }
  });

  const createVariantMutation = useMutation({
    mutationFn: async (data: VariantFormData) => {
      return await apiRequest("POST", `/api/admin/products/${selectedProduct?.id}/variants`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/variants", selectedProduct?.id] });
      setShowVariantDialog(false);
      setVariantForm({ size: "", color: "", price: "", compareAtPrice: "", stockQuantity: 0 });
      toast({ title: "Success", description: "Variant created with auto-generated SKU" });
    }
  });

  const calculateCostsMutation = useMutation({
    mutationFn: async (data: CostingFormData) => {
      return await apiRequest("POST", `/api/admin/variants/${selectedVariant?.id}/calculate-costs`, data);
    },
    onSuccess: (result) => {
      toast({ 
        title: "Costs Calculated", 
        description: `Suggested price: $${result.actualPrice.toFixed(2)} (${result.margin.toFixed(1)}% margin)` 
      });
    }
  });

  const createCostSheetMutation = useMutation({
    mutationFn: async (data: CostingFormData) => {
      return await apiRequest("POST", `/api/admin/variants/${selectedVariant?.id}/cost-sheet`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/variants", selectedVariant?.id, "cost-breakdown"] });
      setShowCostingDialog(false);
      toast({ title: "Success", description: "Cost sheet created successfully" });
    }
  });

  const markReadyMutation = useMutation({
    mutationFn: async (productId: string) => {
      return await apiRequest("POST", `/api/admin/products/${productId}/mark-ready`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({ title: "Success", description: "Product marked as ready" });
    },
    onError: (error: any) => {
      toast({ 
        title: "Validation Failed", 
        description: error.message || "Product validation failed",
        variant: "destructive" 
      });
    }
  });

  const publishProductMutation = useMutation({
    mutationFn: async (productId: string) => {
      return await apiRequest("POST", `/api/admin/products/${productId}/publish`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({ title: "Success", description: "Product published successfully" });
    },
    onError: (error: any) => {
      toast({ 
        title: "Publish Failed", 
        description: error.message || "Product publish failed",
        variant: "destructive" 
      });
    }
  });

  // Helper functions
  const getStatusColor = (status: string) => {
    switch (status) {
      case "draft": return "bg-gray-100 text-gray-800";
      case "ready": return "bg-blue-100 text-blue-800";
      case "published": return "bg-green-100 text-green-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "draft": return <Clock className="w-4 h-4" />;
      case "ready": return <CheckCircle className="w-4 h-4" />;
      case "published": return <Package className="w-4 h-4" />;
      default: return <AlertTriangle className="w-4 h-4" />;
    }
  };

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Catalog Management</h1>
          <p className="text-muted-foreground">
            Manage products through the unified workflow: Draft → Ready → Published
          </p>
        </div>
        <Button onClick={() => setShowProductDialog(true)} data-testid="button-add-product">
          <Plus className="w-4 h-4 mr-2" />
          Add Product
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="products">Products</TabsTrigger>
          <TabsTrigger value="variants" disabled={!selectedProduct}>
            Variants {selectedProduct && `(${selectedProduct.name})`}
          </TabsTrigger>
          <TabsTrigger value="costing" disabled={!selectedVariant}>
            Costing {selectedVariant && `(${selectedVariant.sku})`}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="products" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Products</CardTitle>
              <CardDescription>
                Manage your product catalog and workflow status
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Base Price</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products.map((product) => (
                    <TableRow 
                      key={product.id}
                      className={selectedProduct?.id === product.id ? "bg-muted" : ""}
                    >
                      <TableCell>
                        <div>
                          <div className="font-medium">{product.name}</div>
                          <div className="text-sm text-muted-foreground">{product.slug}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(product.status)}>
                          {getStatusIcon(product.status)}
                          <span className="ml-1 capitalize">{product.status}</span>
                        </Badge>
                      </TableCell>
                      <TableCell>${product.basePrice}</TableCell>
                      <TableCell>{new Date(product.createdAt).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSelectedProduct(product);
                              setActiveTab("variants");
                            }}
                            data-testid={`button-manage-${product.id}`}
                          >
                            <Settings className="w-4 h-4" />
                          </Button>
                          
                          {product.status === "draft" && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => markReadyMutation.mutate(product.id)}
                              disabled={markReadyMutation.isPending}
                              data-testid={`button-ready-${product.id}`}
                            >
                              <ArrowRight className="w-4 h-4" />
                              Ready
                            </Button>
                          )}
                          
                          {product.status === "ready" && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => publishProductMutation.mutate(product.id)}
                              disabled={publishProductMutation.isPending}
                              data-testid={`button-publish-${product.id}`}
                            >
                              <Upload className="w-4 h-4" />
                              Publish
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="variants" className="space-y-4">
          {selectedProduct && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Variants for {selectedProduct.name}</CardTitle>
                    <CardDescription>
                      Manage product variants with auto-generated SKUs
                    </CardDescription>
                  </div>
                  <Button onClick={() => setShowVariantDialog(true)} data-testid="button-add-variant">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Variant
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>SKU</TableHead>
                      <TableHead>Size</TableHead>
                      <TableHead>Color</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Stock</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {variants.map((variant) => (
                      <TableRow 
                        key={variant.id}
                        className={selectedVariant?.id === variant.id ? "bg-muted" : ""}
                      >
                        <TableCell className="font-mono">{variant.sku}</TableCell>
                        <TableCell>{variant.size || "-"}</TableCell>
                        <TableCell>{variant.color || "-"}</TableCell>
                        <TableCell>${variant.price}</TableCell>
                        <TableCell>{variant.stockQuantity}</TableCell>
                        <TableCell>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSelectedVariant(variant);
                              setActiveTab("costing");
                            }}
                            data-testid={`button-costing-${variant.id}`}
                          >
                            <Calculator className="w-4 h-4" />
                            Costing
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="costing" className="space-y-4">
          {selectedVariant && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Costing for {selectedVariant.sku}</CardTitle>
                    <CardDescription>
                      Calculate landed costs and set pricing with approval workflow
                    </CardDescription>
                  </div>
                  <Button onClick={() => setShowCostingDialog(true)} data-testid="button-calculate-costs">
                    <Calculator className="w-4 h-4 mr-2" />
                    Calculate Costs
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {costBreakdown ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium">Cost Breakdown</h3>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span>Supplier Cost:</span>
                          <span>${costBreakdown.costs.supplierCost.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Shipping:</span>
                          <span>${costBreakdown.costs.shippingCost.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Duties & Taxes:</span>
                          <span>${costBreakdown.costs.dutiesTaxes.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Handling:</span>
                          <span>${costBreakdown.costs.handlingFees.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Misc Costs:</span>
                          <span>${costBreakdown.costs.miscCosts.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between font-semibold border-t pt-2">
                          <span>Landed Cost:</span>
                          <span>${costBreakdown.costs.landedCost.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium">Pricing</h3>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span>Method:</span>
                          <span className="capitalize">{costBreakdown.pricing.method}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Suggested Price:</span>
                          <span>${costBreakdown.pricing.suggestedPrice.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Actual Price:</span>
                          <span>${costBreakdown.pricing.actualPrice.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Margin:</span>
                          <span>{costBreakdown.pricing.margin.toFixed(1)}%</span>
                        </div>
                        <div className="flex justify-between font-semibold border-t pt-2">
                          <span>Profit:</span>
                          <span className="text-green-600">${costBreakdown.pricing.profit.toFixed(2)}</span>
                        </div>
                      </div>
                      
                      {costBreakdown.approval.requiresApproval && (
                        <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                          <div className="flex items-center">
                            <AlertTriangle className="w-4 h-4 text-yellow-600 mr-2" />
                            <span className="text-sm font-medium text-yellow-800">
                              Approval Required
                            </span>
                          </div>
                          <p className="text-sm text-yellow-700 mt-1">
                            Price change exceeds 10% threshold
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Calculator className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium">No cost calculation yet</h3>
                    <p className="text-muted-foreground mb-4">
                      Calculate costs to see pricing breakdown
                    </p>
                    <Button onClick={() => setShowCostingDialog(true)}>
                      Calculate Costs
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Product Creation Dialog */}
      <Dialog open={showProductDialog} onOpenChange={setShowProductDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Product</DialogTitle>
            <DialogDescription>
              Add a new product to your catalog. It will start in draft status.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="product-name">Product Name</Label>
              <Input
                id="product-name"
                value={productForm.name}
                onChange={(e) => {
                  const name = e.target.value;
                  setProductForm(prev => ({
                    ...prev,
                    name,
                    slug: generateSlug(name)
                  }));
                }}
                data-testid="input-product-name"
              />
            </div>
            <div>
              <Label htmlFor="product-slug">Slug</Label>
              <Input
                id="product-slug"
                value={productForm.slug}
                onChange={(e) => setProductForm(prev => ({ ...prev, slug: e.target.value }))}
                data-testid="input-product-slug"
              />
            </div>
            <div>
              <Label htmlFor="product-description">Description</Label>
              <Textarea
                id="product-description"
                value={productForm.description}
                onChange={(e) => setProductForm(prev => ({ ...prev, description: e.target.value }))}
                data-testid="textarea-product-description"
              />
            </div>
            <div>
              <Label htmlFor="product-collection">Collection</Label>
              <Select
                value={productForm.collectionId}
                onValueChange={(value) => setProductForm(prev => ({ ...prev, collectionId: value }))}
              >
                <SelectTrigger data-testid="select-collection">
                  <SelectValue placeholder="Select a collection" />
                </SelectTrigger>
                <SelectContent>
                  {collections.map((collection) => (
                    <SelectItem key={collection.id} value={collection.id}>
                      {collection.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowProductDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={() => createProductMutation.mutate(productForm)}
              disabled={createProductMutation.isPending || !productForm.name}
              data-testid="button-create-product"
            >
              Create Product
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Variant Creation Dialog */}
      <Dialog open={showVariantDialog} onOpenChange={setShowVariantDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Variant</DialogTitle>
            <DialogDescription>
              Add a new variant with auto-generated SKU for {selectedProduct?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="variant-size">Size</Label>
                <Input
                  id="variant-size"
                  value={variantForm.size}
                  onChange={(e) => setVariantForm(prev => ({ ...prev, size: e.target.value }))}
                  placeholder="e.g., S, M, L"
                  data-testid="input-variant-size"
                />
              </div>
              <div>
                <Label htmlFor="variant-color">Color</Label>
                <Input
                  id="variant-color"
                  value={variantForm.color}
                  onChange={(e) => setVariantForm(prev => ({ ...prev, color: e.target.value }))}
                  placeholder="e.g., Black, White"
                  data-testid="input-variant-color"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="variant-price">Price</Label>
                <Input
                  id="variant-price"
                  type="number"
                  step="0.01"
                  value={variantForm.price}
                  onChange={(e) => setVariantForm(prev => ({ ...prev, price: e.target.value }))}
                  data-testid="input-variant-price"
                />
              </div>
              <div>
                <Label htmlFor="variant-compare-price">Compare At Price</Label>
                <Input
                  id="variant-compare-price"
                  type="number"
                  step="0.01"
                  value={variantForm.compareAtPrice}
                  onChange={(e) => setVariantForm(prev => ({ ...prev, compareAtPrice: e.target.value }))}
                  data-testid="input-variant-compare-price"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="variant-stock">Stock Quantity</Label>
              <Input
                id="variant-stock"
                type="number"
                value={variantForm.stockQuantity}
                onChange={(e) => setVariantForm(prev => ({ ...prev, stockQuantity: parseInt(e.target.value) || 0 }))}
                data-testid="input-variant-stock"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowVariantDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={() => createVariantMutation.mutate(variantForm)}
              disabled={createVariantMutation.isPending || !variantForm.price}
              data-testid="button-create-variant"
            >
              Create Variant
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Costing Dialog */}
      <Dialog open={showCostingDialog} onOpenChange={setShowCostingDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Calculate Costs</DialogTitle>
            <DialogDescription>
              Set up cost calculation and pricing for {selectedVariant?.sku}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium mb-3">Cost Components</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="supplier-cost">Supplier Cost</Label>
                  <Input
                    id="supplier-cost"
                    type="number"
                    step="0.01"
                    value={costingForm.supplierCost}
                    onChange={(e) => setCostingForm(prev => ({ ...prev, supplierCost: e.target.value }))}
                    data-testid="input-supplier-cost"
                  />
                </div>
                <div>
                  <Label htmlFor="fx-rate">FX Rate</Label>
                  <Input
                    id="fx-rate"
                    type="number"
                    step="0.0001"
                    value={costingForm.fxRate}
                    onChange={(e) => setCostingForm(prev => ({ ...prev, fxRate: e.target.value }))}
                    data-testid="input-fx-rate"
                  />
                </div>
                <div>
                  <Label htmlFor="shipping-cost">Shipping</Label>
                  <Input
                    id="shipping-cost"
                    type="number"
                    step="0.01"
                    value={costingForm.shippingCost}
                    onChange={(e) => setCostingForm(prev => ({ ...prev, shippingCost: e.target.value }))}
                    data-testid="input-shipping-cost"
                  />
                </div>
                <div>
                  <Label htmlFor="duties-taxes">Duties & Taxes</Label>
                  <Input
                    id="duties-taxes"
                    type="number"
                    step="0.01"
                    value={costingForm.dutiesTaxes}
                    onChange={(e) => setCostingForm(prev => ({ ...prev, dutiesTaxes: e.target.value }))}
                    data-testid="input-duties-taxes"
                  />
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-medium mb-3">Pricing</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="pricing-method">Pricing Method</Label>
                  <Select
                    value={costingForm.pricingMethod}
                    onValueChange={(value: any) => setCostingForm(prev => ({ ...prev, pricingMethod: value }))}
                  >
                    <SelectTrigger data-testid="select-pricing-method">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="multiplier">Multiplier</SelectItem>
                      <SelectItem value="margin">Margin %</SelectItem>
                      <SelectItem value="fixed">Fixed Price</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="pricing-value">Pricing Value</Label>
                  <Input
                    id="pricing-value"
                    type="number"
                    step="0.01"
                    value={costingForm.pricingValue}
                    onChange={(e) => setCostingForm(prev => ({ ...prev, pricingValue: e.target.value }))}
                    data-testid="input-pricing-value"
                  />
                </div>
              </div>
              <div className="mt-4">
                <Label htmlFor="rounding-rule">Rounding Rule</Label>
                <Select
                  value={costingForm.roundingRule}
                  onValueChange={(value: any) => setCostingForm(prev => ({ ...prev, roundingRule: value }))}
                >
                  <SelectTrigger data-testid="select-rounding-rule">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No Rounding</SelectItem>
                    <SelectItem value="nearest_99">Nearest .99</SelectItem>
                    <SelectItem value="nearest_95">Nearest .95</SelectItem>
                    <SelectItem value="nearest_50">Nearest .50</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => calculateCostsMutation.mutate(costingForm)}
              disabled={calculateCostsMutation.isPending}
              data-testid="button-preview-costs"
            >
              <Eye className="w-4 h-4 mr-2" />
              Preview
            </Button>
            <Button 
              onClick={() => createCostSheetMutation.mutate(costingForm)}
              disabled={createCostSheetMutation.isPending || !costingForm.supplierCost}
              data-testid="button-save-costing"
            >
              <Save className="w-4 h-4 mr-2" />
              Save Cost Sheet
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}