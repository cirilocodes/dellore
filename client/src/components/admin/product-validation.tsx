import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useQueryClient } from "@tanstack/react-query";
import { 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  Play,
  Pause,
  Eye,
  Package,
  DollarSign,
  ImageIcon,
  FileText,
  RefreshCw
} from "lucide-react";

interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  basePrice: string;
  imageUrls: string[] | null;
  status: "draft" | "ready" | "published";
  isActive: boolean;
  category: string;
  stockQuantity: number;
  createdAt: string;
  updatedAt: string;
}

interface ValidationResult {
  productId: string;
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
}

interface ValidationError {
  field: string;
  message: string;
  severity: "error" | "warning";
}

interface ValidationWarning {
  field: string;
  message: string;
  recommendation: string;
}

const VALIDATION_RULES = [
  { field: "name", required: true, minLength: 3, message: "Product name must be at least 3 characters" },
  { field: "description", required: true, minLength: 20, message: "Description must be at least 20 characters" },
  { field: "basePrice", required: true, min: 0.01, message: "Price must be greater than 0" },
  { field: "imageUrls", required: true, minCount: 1, message: "At least 1 product image is required" },
  { field: "category", required: true, message: "Category is required" },
  { field: "slug", required: true, unique: true, message: "Product slug must be unique" },
];

export function ProductValidationPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [validationResults, setValidationResults] = useState<ValidationResult[]>([]);
  const [currentTab, setCurrentTab] = useState<"draft" | "ready" | "published">("draft");

  // Fetch products by status
  const { data: products = [], isLoading, refetch } = useQuery<Product[]>({
    queryKey: ["/api/products", { status: currentTab }],
  });

  // Validate products mutation
  const validateProductsMutation = useMutation({
    mutationFn: async (productIds: string[]) => {
      const res = await apiRequest("POST", "/api/products/validate", { productIds });
      return await res.json();
    },
    onSuccess: (results: ValidationResult[]) => {
      setValidationResults(results);
      const validCount = results.filter(r => r.isValid).length;
      const invalidCount = results.filter(r => !r.isValid).length;
      
      toast({
        title: "Validation Complete",
        description: `${validCount} valid, ${invalidCount} invalid products`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Validation failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Mark products as ready mutation
  const markReadyMutation = useMutation({
    mutationFn: async (productIds: string[]) => {
      const res = await apiRequest("PUT", "/api/products/mark-ready", { productIds });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      setSelectedProducts([]);
      toast({ title: "Products marked as ready for publishing" });
    },
    onError: (error: any) => {
      toast({
        title: "Error marking products ready",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Publish products mutation
  const publishProductsMutation = useMutation({
    mutationFn: async (productIds: string[]) => {
      const res = await apiRequest("PUT", "/api/products/publish", { productIds });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      setSelectedProducts([]);
      toast({ title: "Products published to storefront" });
    },
    onError: (error: any) => {
      toast({
        title: "Error publishing products",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Validate individual product
  const validateProduct = (product: Product): ValidationResult => {
    const errors: ValidationError[] = [];
    const warnings: ValidationWarning[] = [];

    VALIDATION_RULES.forEach(rule => {
      const value = (product as any)[rule.field];
      
      if (rule.required && (!value || (Array.isArray(value) && value.length === 0))) {
        errors.push({
          field: rule.field,
          message: rule.message,
          severity: "error"
        });
      }
      
      if (rule.minLength && value && value.length < rule.minLength) {
        errors.push({
          field: rule.field,
          message: rule.message,
          severity: "error"
        });
      }
      
      if (rule.min && value && parseFloat(value) < rule.min) {
        errors.push({
          field: rule.field,
          message: rule.message,
          severity: "error"
        });
      }
      
      if (rule.minCount && Array.isArray(value) && value.length < rule.minCount) {
        errors.push({
          field: rule.field,
          message: rule.message,
          severity: "error"
        });
      }
    });

    // Additional warnings
    if (product.description && product.description.length < 50) {
      warnings.push({
        field: "description",
        message: "Description is short",
        recommendation: "Consider adding more detailed description for better SEO"
      });
    }

    if (product.imageUrls && product.imageUrls.length < 3) {
      warnings.push({
        field: "imageUrls",
        message: "Few product images",
        recommendation: "Add more images to improve conversion rates"
      });
    }

    return {
      productId: product.id,
      isValid: errors.length === 0,
      errors,
      warnings
    };
  };

  const handleValidateSelected = () => {
    if (selectedProducts.length === 0) {
      toast({
        title: "No products selected",
        description: "Please select products to validate",
        variant: "destructive",
      });
      return;
    }
    
    validateProductsMutation.mutate(selectedProducts);
  };

  const handleMarkReady = () => {
    const validProductIds = validationResults
      .filter(r => r.isValid && selectedProducts.includes(r.productId))
      .map(r => r.productId);
    
    if (validProductIds.length === 0) {
      toast({
        title: "No valid products selected",
        description: "Please validate products first and select only valid ones",
        variant: "destructive",
      });
      return;
    }
    
    markReadyMutation.mutate(validProductIds);
  };

  const handlePublish = () => {
    const readyProducts = products.filter(p => p.status === "ready" && selectedProducts.includes(p.id));
    
    if (readyProducts.length === 0) {
      toast({
        title: "No ready products selected",
        description: "Please select products that are ready for publishing",
        variant: "destructive",
      });
      return;
    }
    
    publishProductsMutation.mutate(readyProducts.map(p => p.id));
  };

  const getValidationStatus = (product: Product) => {
    const result = validationResults.find(r => r.productId === product.id);
    if (!result) return null;
    
    return result.isValid ? (
      <Badge className="bg-green-100 text-green-800">
        <CheckCircle className="w-3 h-3 mr-1" />
        Valid
      </Badge>
    ) : (
      <Badge variant="destructive">
        <XCircle className="w-3 h-3 mr-1" />
        {result.errors.length} errors
      </Badge>
    );
  };

  const getProductStatusBadge = (status: string) => {
    switch (status) {
      case "draft":
        return <Badge variant="secondary">Draft</Badge>;
      case "ready":
        return <Badge className="bg-blue-100 text-blue-800">Ready</Badge>;
      case "published":
        return <Badge className="bg-green-100 text-green-800">Published</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const filteredProducts = products.filter(p => p.status === currentTab);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Package className="w-5 h-5 mr-2" />
            Product Validation & Publishing
          </CardTitle>
          <CardDescription>
            Validate product information and publish to storefront
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          {/* Tab Navigation */}
          <div className="flex space-x-2 mb-6">
            {["draft", "ready", "published"].map((tab) => (
              <Button
                key={tab}
                variant={currentTab === tab ? "default" : "outline"}
                onClick={() => setCurrentTab(tab as any)}
                data-testid={`tab-${tab}`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
                <Badge variant="secondary" className="ml-2">
                  {products.filter(p => p.status === tab).length}
                </Badge>
              </Button>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-between items-center mb-6">
            <div className="flex space-x-2">
              <Button
                onClick={handleValidateSelected}
                disabled={selectedProducts.length === 0 || validateProductsMutation.isPending}
                data-testid="button-validate-selected"
              >
                {validateProductsMutation.isPending ? (
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <CheckCircle className="w-4 h-4 mr-2" />
                )}
                Validate Selected
              </Button>
              
              {currentTab === "draft" && (
                <Button
                  onClick={handleMarkReady}
                  disabled={selectedProducts.length === 0 || markReadyMutation.isPending}
                  data-testid="button-mark-ready"
                >
                  <Play className="w-4 h-4 mr-2" />
                  Mark Ready
                </Button>
              )}
              
              {currentTab === "ready" && (
                <Button
                  onClick={handlePublish}
                  disabled={selectedProducts.length === 0 || publishProductsMutation.isPending}
                  data-testid="button-publish"
                >
                  <Play className="w-4 h-4 mr-2" />
                  Publish to Storefront
                </Button>
              )}
            </div>
            
            <div className="text-sm text-muted-foreground">
              {selectedProducts.length} of {filteredProducts.length} selected
            </div>
          </div>

          {/* Products Table */}
          <div className="border rounded-lg overflow-hidden">
            <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
              <Table>
                <TableHeader className="sticky top-0 bg-background">
                  <TableRow>
                    <TableHead className="w-12">
                      <input
                        type="checkbox"
                        checked={selectedProducts.length === filteredProducts.length && filteredProducts.length > 0}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedProducts(filteredProducts.map(p => p.id));
                          } else {
                            setSelectedProducts([]);
                          }
                        }}
                        data-testid="checkbox-select-all"
                      />
                    </TableHead>
                    <TableHead>Product</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Images</TableHead>
                    <TableHead>Stock</TableHead>
                    <TableHead>Validation</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8">
                        Loading products...
                      </TableCell>
                    </TableRow>
                  ) : filteredProducts.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8">
                        No {currentTab} products found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredProducts.map((product) => {
                      const isSelected = selectedProducts.includes(product.id);
                      const validation = validationResults.find(r => r.productId === product.id);
                      
                      return (
                        <TableRow key={product.id} className="hover:bg-muted/50">
                          <TableCell>
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedProducts([...selectedProducts, product.id]);
                                } else {
                                  setSelectedProducts(selectedProducts.filter(id => id !== product.id));
                                }
                              }}
                              data-testid={`checkbox-product-${product.id}`}
                            />
                          </TableCell>
                          
                          <TableCell>
                            <div className="flex items-center space-x-3">
                              {product.imageUrls && product.imageUrls.length > 0 ? (
                                <img
                                  src={product.imageUrls[0]}
                                  alt={product.name}
                                  className="w-12 h-12 object-cover rounded"
                                />
                              ) : (
                                <div className="w-12 h-12 bg-muted rounded flex items-center justify-center">
                                  <ImageIcon className="w-4 h-4 text-muted-foreground" />
                                </div>
                              )}
                              <div>
                                <div className="font-medium">{product.name}</div>
                                <div className="text-sm text-muted-foreground">/{product.slug}</div>
                              </div>
                            </div>
                          </TableCell>
                          
                          <TableCell>
                            {getProductStatusBadge(product.status)}
                          </TableCell>
                          
                          <TableCell>
                            <span className="font-mono">GHS {product.basePrice}</span>
                          </TableCell>
                          
                          <TableCell>
                            <div className="flex items-center">
                              <ImageIcon className="w-4 h-4 mr-1 text-muted-foreground" />
                              {product.imageUrls ? product.imageUrls.length : 0}
                            </div>
                          </TableCell>
                          
                          <TableCell>
                            <span className={`font-medium ${product.stockQuantity > 0 ? 'text-green-600' : 'text-red-600'}`}>
                              {product.stockQuantity}
                            </span>
                          </TableCell>
                          
                          <TableCell>
                            {validation ? (
                              <div className="space-y-1">
                                {getValidationStatus(product)}
                                {validation.errors.length > 0 && (
                                  <div className="text-xs text-red-600">
                                    {validation.errors.slice(0, 2).map((error, i) => (
                                      <div key={i}>• {error.message}</div>
                                    ))}
                                    {validation.errors.length > 2 && (
                                      <div>• +{validation.errors.length - 2} more</div>
                                    )}
                                  </div>
                                )}
                              </div>
                            ) : (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => validateProductsMutation.mutate([product.id])}
                                data-testid={`button-validate-${product.id}`}
                              >
                                <CheckCircle className="w-3 h-3 mr-1" />
                                Validate
                              </Button>
                            )}
                          </TableCell>
                          
                          <TableCell>
                            <Button
                              size="sm"
                              variant="ghost"
                              asChild
                              data-testid={`button-edit-${product.id}`}
                            >
                              <a href={`/admin/products/${product.id}/edit`}>
                                <Eye className="w-3 h-3 mr-1" />
                                Edit
                              </a>
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </div>

          {/* Validation Summary */}
          {validationResults.length > 0 && (
            <div className="mt-6 p-4 border rounded-lg bg-muted/50">
              <h3 className="font-medium mb-2">Validation Summary</h3>
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <div className="text-green-600 font-semibold">
                    {validationResults.filter(r => r.isValid).length} Valid
                  </div>
                  <div className="text-muted-foreground">Ready to publish</div>
                </div>
                <div>
                  <div className="text-red-600 font-semibold">
                    {validationResults.filter(r => !r.isValid).length} Invalid
                  </div>
                  <div className="text-muted-foreground">Need attention</div>
                </div>
                <div>
                  <div className="text-yellow-600 font-semibold">
                    {validationResults.reduce((sum, r) => sum + r.warnings.length, 0)} Warnings
                  </div>
                  <div className="text-muted-foreground">Recommendations</div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}