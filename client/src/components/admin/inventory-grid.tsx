import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { calculatePricing, type PricingInput, formatPrice, formatPercentage } from "@shared/pricing";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { 
  Download, 
  Upload, 
  Plus, 
  Trash2, 
  Copy, 
  ArrowDown, 
  Search,
  Filter,
  Calculator,
  CheckCircle,
  Clock,
  AlertCircle
} from "lucide-react";

interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  supplierCost: number;
  supplierCurrency: string;
  fxRate: number;
  intlShipping: number;
  localShipping: number;
  duties: number;
  feesPercentage: number;
  miscCosts: number;
  landedCost: number;
  pricingRule: "multiplier" | "margin" | "fixed";
  pricingArgument: number;
  markdownPercentage: number;
  psychologicalRounding: "none" | "99" | "95";
  basePrice: number;
  computedMargin: number;
  profit: number;
  stockQuantity: number;
  reservedQuantity: number;
  pendingQuantity: number;
  status: "draft" | "ready" | "published";
  inventoryPolicy: "stock" | "order_first";
  supplierId?: string;
  collectionId?: string;
  selected?: boolean;
}

interface Supplier {
  id: string;
  name: string;
  currency: string;
}

interface Collection {
  id: string;
  name: string;
}

type ViewMode = "supplier-catalog" | "costing-pricing" | "publish-queue";

const COLUMNS = {
  "supplier-catalog": [
    { key: "name", label: "Product Name", editable: true, width: 200 },
    { key: "sku", label: "SKU", editable: true, width: 120 },
    { key: "collectionId", label: "Collection", editable: true, width: 140, type: "select" },
    { key: "supplierCost", label: "Supplier Cost", editable: true, width: 120, type: "number" },
    { key: "supplierCurrency", label: "Currency", editable: true, width: 100, type: "select" },
    { key: "stockQuantity", label: "Stock", editable: true, width: 80, type: "number" },
    { key: "status", label: "Status", editable: false, width: 100 },
  ],
  "costing-pricing": [
    { key: "name", label: "Product", editable: false, width: 180 },
    { key: "supplierCost", label: "Supplier Cost", editable: true, width: 120, type: "number" },
    { key: "fxRate", label: "FX Rate", editable: true, width: 100, type: "number" },
    { key: "intlShipping", label: "Intl Ship", editable: true, width: 100, type: "number" },
    { key: "duties", label: "Duties", editable: true, width: 100, type: "number" },
    { key: "feesPercentage", label: "Fees %", editable: true, width: 80, type: "number" },
    { key: "landedCost", label: "Landed Cost", editable: false, width: 120 },
    { key: "pricingRule", label: "Rule", editable: true, width: 100, type: "select" },
    { key: "pricingArgument", label: "Argument", editable: true, width: 100, type: "number" },
    { key: "basePrice", label: "Price", editable: false, width: 100 },
    { key: "computedMargin", label: "Margin %", editable: false, width: 100 },
  ],
  "publish-queue": [
    { key: "name", label: "Product Name", editable: false, width: 200 },
    { key: "sku", label: "SKU", editable: false, width: 120 },
    { key: "collectionId", label: "Collection", editable: true, width: 140, type: "select" },
    { key: "basePrice", label: "Price", editable: false, width: 100 },
    { key: "stockQuantity", label: "Stock", editable: false, width: 80 },
    { key: "status", label: "Status", editable: false, width: 100 },
    { key: "inventoryPolicy", label: "Policy", editable: true, width: 120, type: "select" },
  ],
} as const;

export function InventoryGrid() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [viewMode, setViewMode] = useState<ViewMode>("supplier-catalog");
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState("");
  const [editingCell, setEditingCell] = useState<{ rowId: string; column: string } | null>(null);
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [selectedCollection, setSelectedCollection] = useState<string>("all");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch data
  const { data: items = [], isLoading } = useQuery<InventoryItem[]>({
    queryKey: ["/api/admin/inventory", viewMode, filters],
  });

  const { data: suppliers = [] } = useQuery<Supplier[]>({
    queryKey: ["/api/suppliers"],
  });

  const { data: collections = [] } = useQuery<Collection[]>({
    queryKey: ["/api/collections"],
  });

  // Mutations
  const updateItemMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<InventoryItem> }) => {
      return apiRequest("PUT", `/api/admin/inventory/${id}`, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/inventory"] });
      toast({ title: "Item updated successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Update failed", description: error.message, variant: "destructive" });
    },
  });

  const bulkUpdateMutation = useMutation({
    mutationFn: async (updates: { id: string; updates: Partial<InventoryItem> }[]) => {
      return apiRequest("PUT", "/api/admin/inventory/bulk", { updates });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/inventory"] });
      toast({ title: "Bulk update completed" });
    },
  });

  const recomputePricingMutation = useMutation({
    mutationFn: async (itemIds: string[]) => {
      return apiRequest("POST", "/api/admin/inventory/recompute-pricing", { itemIds });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/inventory"] });
      toast({ title: "Pricing recomputed successfully" });
    },
  });

  // Handle cell edit
  const handleCellEdit = (rowId: string, column: string, value: any) => {
    const item = items.find(i => i.id === rowId);
    if (!item) return;

    let updates: Partial<InventoryItem> = { [column]: value };

    // Auto-recalculate pricing if pricing-related fields change
    if (['supplierCost', 'fxRate', 'intlShipping', 'localShipping', 'duties', 'feesPercentage', 'miscCosts', 'pricingRule', 'pricingArgument', 'markdownPercentage'].includes(column)) {
      const pricingInput: PricingInput = {
        supplierCost: column === 'supplierCost' ? value : item.supplierCost,
        fxRate: column === 'fxRate' ? value : item.fxRate,
        intlShipping: column === 'intlShipping' ? value : item.intlShipping,
        localShipping: column === 'localShipping' ? value : item.localShipping,
        duties: column === 'duties' ? value : item.duties,
        feesPercentage: column === 'feesPercentage' ? value : item.feesPercentage,
        miscCosts: column === 'miscCosts' ? value : item.miscCosts,
        pricingRule: column === 'pricingRule' ? value : item.pricingRule,
        pricingArgument: column === 'pricingArgument' ? value : item.pricingArgument,
        markdownPercentage: column === 'markdownPercentage' ? value : item.markdownPercentage,
        psychologicalRounding: item.psychologicalRounding,
      };

      const result = calculatePricing(pricingInput);
      updates = {
        ...updates,
        landedCost: result.landedCost,
        basePrice: result.finalPrice,
        computedMargin: result.marginPercentage,
        profit: result.profit,
      };
    }

    updateItemMutation.mutate({ id: rowId, updates });
    setEditingCell(null);
  };

  // Fill down functionality
  const handleFillDown = (column: string) => {
    const selectedRows = Array.from(selectedItems);
    if (selectedRows.length < 2) {
      toast({ title: "Select at least 2 rows to fill down", variant: "destructive" });
      return;
    }

    const firstItem = items.find(i => i.id === selectedRows[0]);
    if (!firstItem) return;

    const value = firstItem[column as keyof InventoryItem];
    const updates = selectedRows.slice(1).map(id => ({
      id,
      updates: { [column]: value },
    }));

    bulkUpdateMutation.mutate(updates);
  };

  // CSV Export
  const handleExport = () => {
    const columns = COLUMNS[viewMode];
    const csvContent = [
      columns.map(col => col.label).join(","),
      ...items.map(item => 
        columns.map(col => {
          const value = item[col.key as keyof InventoryItem];
          return typeof value === "string" && value.includes(",") ? `"${value}"` : value;
        }).join(",")
      ),
    ].join("\\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `inventory-${viewMode}-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // CSV Import
  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const csv = e.target?.result as string;
      const lines = csv.split("\\n");
      const headers = lines[0].split(",");
      
      // Process CSV data and create bulk update
      // Implementation would parse CSV and validate data
      toast({ title: "CSV import functionality coming soon" });
    };
    reader.readAsText(file);
  };

  const columns = COLUMNS[viewMode];
  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.sku.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCollection = selectedCollection === "all" || 
      item.collectionId === selectedCollection;
    
    return matchesSearch && matchesCollection;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "published": return "bg-green-100 text-green-800";
      case "ready": return "bg-blue-100 text-blue-800";
      case "draft": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "published": return <CheckCircle className="w-3 h-3" />;
      case "ready": return <Clock className="w-3 h-3" />;
      case "draft": return <AlertCircle className="w-3 h-3" />;
      default: return null;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p>Loading inventory...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Inventory Management</h1>
          <p className="text-muted-foreground">Excel-like interface for managing products, pricing, and inventory</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button onClick={() => recomputePricingMutation.mutate(Array.from(selectedItems))} disabled={selectedItems.size === 0}>
            <Calculator className="w-4 h-4 mr-2" />
            Recompute Pricing
          </Button>
          <Button variant="outline" onClick={handleExport}>
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
          <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
            <Upload className="w-4 h-4 mr-2" />
            Import CSV
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            className="hidden"
            onChange={handleImport}
          />
        </div>
      </div>

      {/* View Tabs */}
      <Tabs value={viewMode} onValueChange={(value) => setViewMode(value as ViewMode)}>
        <TabsList>
          <TabsTrigger value="supplier-catalog">Supplier Catalog</TabsTrigger>
          <TabsTrigger value="costing-pricing">Costing & Pricing</TabsTrigger>
          <TabsTrigger value="publish-queue">Publish Queue</TabsTrigger>
        </TabsList>

        {/* Toolbar */}
        <div className="flex items-center space-x-4 py-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8"
              />
            </div>
          </div>
          
          {/* Collection Filter */}
          <div className="min-w-[180px]">
            <Select value={selectedCollection} onValueChange={setSelectedCollection}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by collection" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Collections</SelectItem>
                {collections.map((collection) => (
                  <SelectItem key={collection.id} value={collection.id}>
                    {collection.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <Badge variant="secondary">
            {selectedItems.size} selected
          </Badge>
          <Button size="sm" variant="outline" onClick={() => setSelectedItems(new Set())}>
            Clear Selection
          </Button>
        </div>

        {/* Grid Content */}
        <TabsContent value={viewMode} className="space-y-4">
          <div className="border rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted">
                  <tr>
                    <th className="w-12 p-2">
                      <Checkbox
                        checked={selectedItems.size === filteredItems.length && filteredItems.length > 0}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setSelectedItems(new Set(filteredItems.map(item => item.id)));
                          } else {
                            setSelectedItems(new Set());
                          }
                        }}
                      />
                    </th>
                    {columns.map((column) => (
                      <th 
                        key={column.key} 
                        className="text-left p-2 font-medium border-r"
                        style={{ width: column.width }}
                      >
                        <div className="flex items-center space-x-1">
                          <span>{column.label}</span>
                          {column.editable && (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-4 w-4 p-0"
                              onClick={() => handleFillDown(column.key)}
                              title="Fill down to selected rows"
                            >
                              <ArrowDown className="w-3 h-3" />
                            </Button>
                          )}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredItems.map((item) => (
                    <tr key={item.id} className={`border-b hover:bg-muted/50 ${selectedItems.has(item.id) ? 'bg-blue-50' : ''}`}>
                      <td className="p-2">
                        <Checkbox
                          checked={selectedItems.has(item.id)}
                          onCheckedChange={(checked) => {
                            const newSelected = new Set(selectedItems);
                            if (checked) {
                              newSelected.add(item.id);
                            } else {
                              newSelected.delete(item.id);
                            }
                            setSelectedItems(newSelected);
                          }}
                        />
                      </td>
                      {columns.map((column) => (
                        <td key={`${item.id}-${column.key}`} className="p-2 border-r">
                          <GridCell
                            item={item}
                            column={column}
                            isEditing={editingCell?.rowId === item.id && editingCell?.column === column.key}
                            onEdit={(value) => handleCellEdit(item.id, column.key, value)}
                            onStartEdit={() => setEditingCell({ rowId: item.id, column: column.key })}
                            onCancelEdit={() => setEditingCell(null)}
                            suppliers={suppliers}
                            collections={collections}
                            getStatusColor={getStatusColor}
                            getStatusIcon={getStatusIcon}
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

interface ColumnType {
  key: string;
  label: string;
  editable: boolean;
  width: number;
  type?: "number" | "select" | "text";
}

interface GridCellProps {
  item: InventoryItem;
  column: ColumnType;
  isEditing: boolean;
  onEdit: (value: any) => void;
  onStartEdit: () => void;
  onCancelEdit: () => void;
  suppliers: Supplier[];
  collections: Collection[];
  getStatusColor: (status: string) => string;
  getStatusIcon: (status: string) => React.ReactNode;
}

function GridCell({ 
  item, 
  column, 
  isEditing, 
  onEdit, 
  onStartEdit, 
  onCancelEdit,
  suppliers,
  collections,
  getStatusColor,
  getStatusIcon 
}: GridCellProps) {
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing) {
      const currentValue = item[column.key as keyof InventoryItem];
      setValue(String(currentValue || ""));
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [isEditing, item, column.key]);

  const handleSubmit = () => {
    let processedValue: any = value;
    
    if (column.type === "number") {
      processedValue = parseFloat(value) || 0;
    }
    
    onEdit(processedValue);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSubmit();
    } else if (e.key === "Escape") {
      onCancelEdit();
    }
  };

  const displayValue = item[column.key as keyof InventoryItem];

  if (isEditing && column.editable) {
    if (column.type === "select") {
      const options = getSelectOptions(column.key, suppliers, collections);
      return (
        <Select value={value} onValueChange={(newValue) => { setValue(newValue); onEdit(newValue); }}>
          <SelectTrigger className="h-8 w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      );
    }

    return (
      <Input
        ref={inputRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={handleSubmit}
        onKeyDown={handleKeyDown}
        className="h-8 w-full"
        type={column.type === "number" ? "number" : "text"}
      />
    );
  }

  // Display mode
  const handleClick = () => {
    if (column.editable) {
      onStartEdit();
    }
  };

  // Format display value
  let formattedValue = displayValue;
  if (column.key === "basePrice" || column.key === "landedCost" || column.key.includes("Cost")) {
    formattedValue = formatPrice(Number(displayValue) || 0);
  } else if (column.key === "computedMargin" || column.key.includes("Percentage")) {
    formattedValue = formatPercentage(Number(displayValue) || 0);
  } else if (column.key === "collectionId") {
    // Display collection name instead of ID
    const collection = collections.find(c => c.id === displayValue);
    formattedValue = collection ? collection.name : "No Collection";
  } else if (column.key === "status") {
    return (
      <Badge className={`${getStatusColor(String(displayValue))} text-xs`}>
        <span className="flex items-center space-x-1">
          {getStatusIcon(String(displayValue))}
          <span>{String(displayValue)}</span>
        </span>
      </Badge>
    );
  }

  return (
    <div 
      className={`${column.editable ? 'cursor-pointer hover:bg-muted/50' : ''} p-1 rounded text-sm`}
      onClick={handleClick}
    >
      {String(formattedValue || "")}
    </div>
  );
}

function getSelectOptions(columnKey: string, suppliers: Supplier[], collections: Collection[]) {
  switch (columnKey) {
    case "collectionId":
      return [
        { value: "", label: "No Collection" },
        ...collections.map(collection => ({
          value: collection.id,
          label: collection.name,
        })),
      ];
    case "supplierCurrency":
      return [
        { value: "USD", label: "USD" },
        { value: "GHS", label: "GHS" },
        { value: "EUR", label: "EUR" },
        { value: "CNY", label: "CNY" },
      ];
    case "pricingRule":
      return [
        { value: "multiplier", label: "Multiplier" },
        { value: "margin", label: "Margin %" },
        { value: "fixed", label: "Fixed Price" },
      ];
    case "psychologicalRounding":
      return [
        { value: "none", label: "None" },
        { value: "99", label: ".99" },
        { value: "95", label: ".95" },
      ];
    case "inventoryPolicy":
      return [
        { value: "stock", label: "Stock" },
        { value: "order_first", label: "Order First" },
      ];
    case "status":
      return [
        { value: "draft", label: "Draft" },
        { value: "ready", label: "Ready" },
        { value: "published", label: "Published" },
      ];
    default:
      return [];
  }
}