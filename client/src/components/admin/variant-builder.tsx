import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
  Plus, 
  Minus, 
  X,
  Copy,
  Shuffle,
  Package,
  Palette,
  Ruler,
  Hash,
  DollarSign,
  Save,
  Eye
} from "lucide-react";

interface VariantOption {
  id: string;
  name: string;
  type: "color" | "size" | "material" | "style";
  values: string[];
}

interface ProductVariant {
  id: string;
  sku: string;
  name: string;
  options: Record<string, string>; // e.g., { color: "Red", size: "M" }
  basePrice: string;
  costPrice: string;
  stockQuantity: number;
  weight: string;
  dimensions: string;
  isActive: boolean;
}

interface ProductBase {
  id?: string;
  name: string;
  description: string;
  category: string;
  supplierProductId?: string;
  images: string[];
}

const DEFAULT_VARIANT_OPTIONS: VariantOption[] = [
  {
    id: "colors",
    name: "Color",
    type: "color",
    values: ["Black", "White", "Red", "Blue", "Green", "Gray", "Brown", "Navy", "Pink", "Purple"]
  },
  {
    id: "sizes",
    name: "Size",
    type: "size", 
    values: ["XS", "S", "M", "L", "XL", "XXL", "XXXL"]
  },
  {
    id: "materials",
    name: "Material",
    type: "material",
    values: ["Cotton", "Polyester", "Wool", "Silk", "Linen", "Leather", "Denim"]
  }
];

export function VariantBuilder() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Product base information
  const [productBase, setProductBase] = useState<ProductBase>({
    name: "",
    description: "",
    category: "Fashion",
    images: []
  });

  // Variant configuration
  const [selectedOptions, setSelectedOptions] = useState<VariantOption[]>([]);
  const [customOptions, setCustomOptions] = useState<VariantOption[]>([]);
  
  // Generated variants
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [editingVariant, setEditingVariant] = useState<string | null>(null);

  // Pricing configuration
  const [basePricing, setBasePricing] = useState({
    costPrice: "0",
    markupPercentage: "60",
    priceRounding: "99" as "none" | "99" | "95"
  });

  // Add standard variant option
  const addVariantOption = (option: VariantOption) => {
    if (selectedOptions.find(o => o.id === option.id)) {
      toast({
        title: "Option already added",
        description: "This variant option is already selected",
        variant: "destructive",
      });
      return;
    }
    
    setSelectedOptions([...selectedOptions, { ...option }]);
  };

  // Add custom variant option
  const addCustomOption = () => {
    const customId = `custom-${Date.now()}`;
    const newOption: VariantOption = {
      id: customId,
      name: "Custom Option",
      type: "style",
      values: ["Option 1"]
    };
    
    setCustomOptions([...customOptions, newOption]);
  };

  // Update variant option
  const updateVariantOption = (optionId: string, updates: Partial<VariantOption>) => {
    setSelectedOptions(prev => prev.map(option => 
      option.id === optionId ? { ...option, ...updates } : option
    ));
    
    setCustomOptions(prev => prev.map(option =>
      option.id === optionId ? { ...option, ...updates } : option
    ));
  };

  // Remove variant option
  const removeVariantOption = (optionId: string) => {
    setSelectedOptions(prev => prev.filter(option => option.id !== optionId));
    setCustomOptions(prev => prev.filter(option => option.id !== optionId));
  };

  // Generate all possible variant combinations
  const generateVariants = () => {
    const allOptions = [...selectedOptions, ...customOptions];
    
    if (allOptions.length === 0) {
      toast({
        title: "No variant options",
        description: "Please add at least one variant option",
        variant: "destructive",
      });
      return;
    }

    // Generate cartesian product of all option values
    const combinations = cartesianProduct(allOptions.map(option => 
      option.values.map(value => ({ [option.name.toLowerCase()]: value }))
    ));

    const newVariants: ProductVariant[] = combinations.map((combination, index) => {
      const options = Object.assign({}, ...combination);
      const variantName = Object.values(options).join(" / ");
      const sku = generateSKU(productBase.name, options, index);
      const price = calculateVariantPrice(basePricing);
      
      return {
        id: `variant-${Date.now()}-${index}`,
        sku,
        name: variantName,
        options,
        basePrice: price.toString(),
        costPrice: basePricing.costPrice,
        stockQuantity: 0,
        weight: "0.5",
        dimensions: "",
        isActive: true
      };
    });

    setVariants(newVariants);
    
    toast({
      title: "Variants Generated",
      description: `Created ${newVariants.length} product variants`,
    });
  };

  // Generate SKU
  const generateSKU = (productName: string, options: Record<string, string>, index: number): string => {
    const productCode = productName.slice(0, 3).toUpperCase().replace(/[^A-Z]/g, "");
    const optionCodes = Object.values(options)
      .map(value => value.slice(0, 2).toUpperCase().replace(/[^A-Z]/g, ""))
      .join("");
    const sequence = String(index + 1).padStart(3, "0");
    
    return `${productCode}-${optionCodes}-${sequence}`;
  };

  // Calculate variant price with markup and rounding
  const calculateVariantPrice = (pricing: typeof basePricing): number => {
    const cost = parseFloat(pricing.costPrice || "0");
    const markup = parseFloat(pricing.markupPercentage || "0") / 100;
    const basePrice = cost * (1 + markup);
    
    switch (pricing.priceRounding) {
      case "99":
        return Math.floor(basePrice) + 0.99;
      case "95":
        return Math.floor(basePrice) + 0.95;
      default:
        return Math.round(basePrice * 100) / 100;
    }
  };

  // Cartesian product helper
  const cartesianProduct = <T,>(arrays: T[][]): T[][] => {
    return arrays.reduce<T[][]>(
      (acc, curr) => acc.flatMap(combo => curr.map(item => [...combo, item])),
      [[]]
    );
  };

  // Update individual variant
  const updateVariant = (variantId: string, updates: Partial<ProductVariant>) => {
    setVariants(prev => prev.map(variant =>
      variant.id === variantId ? { ...variant, ...updates } : variant
    ));
  };

  // Remove variant
  const removeVariant = (variantId: string) => {
    setVariants(prev => prev.filter(variant => variant.id !== variantId));
  };

  // Create product with variants mutation
  const createProductMutation = useMutation({
    mutationFn: async () => {
      const productData = {
        ...productBase,
        variants: variants.map(v => ({
          ...v,
          basePrice: parseFloat(v.basePrice),
          costPrice: parseFloat(v.costPrice),
          weight: parseFloat(v.weight) || 0.5
        }))
      };
      
      const res = await apiRequest("POST", "/api/products/with-variants", productData);
      return await res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({
        title: "Product Created",
        description: `Created "${productBase.name}" with ${variants.length} variants`,
      });
      
      // Reset form
      setProductBase({
        name: "",
        description: "",
        category: "Fashion",
        images: []
      });
      setSelectedOptions([]);
      setCustomOptions([]);
      setVariants([]);
    },
    onError: (error: any) => {
      toast({
        title: "Error creating product",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const allVariantOptions = [...selectedOptions, ...customOptions];

  return (
    <div className="space-y-6">
      {/* Product Base Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Package className="w-5 h-5 mr-2" />
            Product Base Information
          </CardTitle>
          <CardDescription>
            Set up the basic product information before creating variants
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="product-name">Product Name *</Label>
              <Input
                id="product-name"
                value={productBase.name}
                onChange={(e) => setProductBase({...productBase, name: e.target.value})}
                placeholder="e.g., Premium Cotton T-Shirt"
                data-testid="input-product-name"
              />
            </div>
            <div>
              <Label htmlFor="category">Category</Label>
              <Select value={productBase.category} onValueChange={(value) => setProductBase({...productBase, category: value})}>
                <SelectTrigger data-testid="select-category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Fashion">Fashion</SelectItem>
                  <SelectItem value="Accessories">Accessories</SelectItem>
                  <SelectItem value="Footwear">Footwear</SelectItem>
                  <SelectItem value="Jewelry">Jewelry</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div>
            <Label htmlFor="description">Product Description</Label>
            <Textarea
              id="description"
              value={productBase.description}
              onChange={(e) => setProductBase({...productBase, description: e.target.value})}
              placeholder="Detailed product description..."
              rows={3}
              data-testid="textarea-description"
            />
          </div>
        </CardContent>
      </Card>

      {/* Variant Options Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Palette className="w-5 h-5 mr-2" />
            Variant Options
          </CardTitle>
          <CardDescription>
            Configure the options that will create different variants (color, size, etc.)
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {/* Standard Options */}
          <div>
            <Label>Add Standard Options</Label>
            <div className="flex flex-wrap gap-2 mt-2">
              {DEFAULT_VARIANT_OPTIONS.map((option) => (
                <Button
                  key={option.id}
                  size="sm"
                  variant="outline"
                  onClick={() => addVariantOption(option)}
                  disabled={selectedOptions.some(o => o.id === option.id)}
                  data-testid={`button-add-${option.id}`}
                >
                  <Plus className="w-3 h-3 mr-1" />
                  {option.name}
                </Button>
              ))}
              <Button
                size="sm"
                variant="outline"
                onClick={addCustomOption}
                data-testid="button-add-custom"
              >
                <Plus className="w-3 h-3 mr-1" />
                Custom Option
              </Button>
            </div>
          </div>

          {/* Selected Options */}
          {allVariantOptions.length > 0 && (
            <div className="space-y-3">
              <Label>Configure Selected Options</Label>
              {allVariantOptions.map((option) => (
                <div key={option.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <Input
                        value={option.name}
                        onChange={(e) => updateVariantOption(option.id, { name: e.target.value })}
                        className="font-medium"
                        data-testid={`input-option-name-${option.id}`}
                      />
                      <Select
                        value={option.type}
                        onValueChange={(value: any) => updateVariantOption(option.id, { type: value })}
                      >
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="color">Color</SelectItem>
                          <SelectItem value="size">Size</SelectItem>
                          <SelectItem value="material">Material</SelectItem>
                          <SelectItem value="style">Style</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => removeVariantOption(option.id)}
                      data-testid={`button-remove-${option.id}`}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                  
                  <div>
                    <Label className="text-xs">Values (one per line)</Label>
                    <Textarea
                      value={option.values.join('\n')}
                      onChange={(e) => updateVariantOption(option.id, { 
                        values: e.target.value.split('\n').filter(v => v.trim()) 
                      })}
                      placeholder="Enter option values..."
                      rows={3}
                      className="text-sm"
                      data-testid={`textarea-values-${option.id}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pricing Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <DollarSign className="w-5 h-5 mr-2" />
            Pricing Configuration
          </CardTitle>
          <CardDescription>
            Set base pricing rules that will apply to all generated variants
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label htmlFor="cost-price">Base Cost Price (GHS)</Label>
              <Input
                id="cost-price"
                type="number"
                step="0.01"
                value={basePricing.costPrice}
                onChange={(e) => setBasePricing({...basePricing, costPrice: e.target.value})}
                data-testid="input-cost-price"
              />
            </div>
            <div>
              <Label htmlFor="markup">Markup Percentage</Label>
              <Input
                id="markup"
                type="number"
                step="1"
                value={basePricing.markupPercentage}
                onChange={(e) => setBasePricing({...basePricing, markupPercentage: e.target.value})}
                data-testid="input-markup"
              />
            </div>
            <div>
              <Label htmlFor="rounding">Price Rounding</Label>
              <Select value={basePricing.priceRounding} onValueChange={(value: any) => setBasePricing({...basePricing, priceRounding: value})}>
                <SelectTrigger data-testid="select-rounding">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No rounding</SelectItem>
                  <SelectItem value="99">End with .99</SelectItem>
                  <SelectItem value="95">End with .95</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="mt-4 p-3 bg-muted rounded">
            <div className="text-sm">
              <strong>Preview:</strong> Cost GHS {basePricing.costPrice} + {basePricing.markupPercentage}% markup = 
              <strong className="ml-1">
                GHS {calculateVariantPrice(basePricing).toFixed(2)}
              </strong>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Generate Variants */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center">
                <Shuffle className="w-5 h-5 mr-2" />
                Generated Variants
              </CardTitle>
              <CardDescription>
                Preview and customize the generated product variants
              </CardDescription>
            </div>
            <Button 
              onClick={generateVariants}
              disabled={allVariantOptions.length === 0}
              data-testid="button-generate-variants"
            >
              <Shuffle className="w-4 h-4 mr-2" />
              Generate Variants
            </Button>
          </div>
        </CardHeader>
        
        {variants.length > 0 && (
          <CardContent>
            <div className="mb-4 flex items-center justify-between">
              <div className="text-sm text-muted-foreground">
                {variants.length} variants generated
              </div>
              <Button
                onClick={() => createProductMutation.mutate()}
                disabled={!productBase.name || variants.length === 0 || createProductMutation.isPending}
                data-testid="button-create-product"
              >
                <Save className="w-4 h-4 mr-2" />
                Create Product with Variants
              </Button>
            </div>
            
            <div className="border rounded-lg overflow-hidden">
              <div className="overflow-x-auto max-h-[400px] overflow-y-auto">
                <Table>
                  <TableHeader className="sticky top-0 bg-background">
                    <TableRow>
                      <TableHead>SKU</TableHead>
                      <TableHead>Variant</TableHead>
                      <TableHead>Price (GHS)</TableHead>
                      <TableHead>Cost (GHS)</TableHead>
                      <TableHead>Stock</TableHead>
                      <TableHead>Weight (kg)</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {variants.map((variant) => (
                      <TableRow key={variant.id}>
                        <TableCell>
                          <code className="text-xs">{variant.sku}</code>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {Object.entries(variant.options).map(([key, value]) => (
                              <Badge key={key} variant="outline" className="text-xs">
                                {value}
                              </Badge>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            step="0.01"
                            value={variant.basePrice}
                            onChange={(e) => updateVariant(variant.id, { basePrice: e.target.value })}
                            className="w-20 h-8 text-sm"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            step="0.01"
                            value={variant.costPrice}
                            onChange={(e) => updateVariant(variant.id, { costPrice: e.target.value })}
                            className="w-20 h-8 text-sm"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            value={variant.stockQuantity}
                            onChange={(e) => updateVariant(variant.id, { stockQuantity: parseInt(e.target.value) || 0 })}
                            className="w-20 h-8 text-sm"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            step="0.1"
                            value={variant.weight}
                            onChange={(e) => updateVariant(variant.id, { weight: e.target.value })}
                            className="w-20 h-8 text-sm"
                          />
                        </TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => removeVariant(variant.id)}
                          >
                            <X className="w-3 h-3" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          </CardContent>
        )}
      </Card>

      {variants.length === 0 && allVariantOptions.length > 0 && (
        <Alert>
          <Shuffle className="w-4 h-4" />
          <AlertDescription>
            Click "Generate Variants" to create all possible combinations of your selected options.
            This will create {allVariantOptions.reduce((total, option) => total * option.values.length, 1)} variants.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}