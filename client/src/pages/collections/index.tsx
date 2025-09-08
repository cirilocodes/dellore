import { useQuery } from "@tanstack/react-query";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, ShoppingCart, Filter, X } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useState, useEffect } from "react";
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Product {
  id: string;
  name: string;
  slug: string;
  basePrice: string;
  imageUrls: string[] | null;
  colors: string[] | null;
  collectionId: string | null;
}

interface Collection {
  id: string;
  name: string;
  slug: string;
  description: string | null;
}

export default function Collections() {
  const [location] = useLocation();
  const [selectedCollection, setSelectedCollection] = useState<string>("all");
  const [priceRange, setPriceRange] = useState([100, 500]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedMaterials, setSelectedMaterials] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<string>("newest");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [desktopFiltersOpen, setDesktopFiltersOpen] = useState(true);

  // Build query parameters for API
  const buildQueryParams = () => {
    const params = new URLSearchParams();
    if (searchQuery) params.set('search', searchQuery);
    if (selectedCollection !== "all") params.set('collection', selectedCollection);
    if (priceRange[0] > 100) params.set('minPrice', priceRange[0].toString());
    if (priceRange[1] < 500) params.set('maxPrice', priceRange[1].toString());
    if (selectedColors.length > 0) params.set('colors', selectedColors.join(','));
    if (sortBy !== "newest") params.set('sortBy', sortBy);
    return params.toString();
  };

  const queryString = buildQueryParams();
  const apiUrl = queryString ? `/api/products?${queryString}` : '/api/products';
  
  const { data: products, isLoading: productsLoading } = useQuery<Product[]>({
    queryKey: [apiUrl],
  });

  const { data: collections, isLoading: collectionsLoading } = useQuery<Collection[]>({
    queryKey: ["/api/collections"],
  });

  // Parse URL parameters to set initial filters
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const collectionParam = urlParams.get('collection');
    const filterParam = urlParams.get('filter');
    const searchParam = urlParams.get('search');
    const sortParam = urlParams.get('sort');
    const categoryParam = urlParams.get('category');
    const subcategoryParam = urlParams.get('subcategory');
    
    if (searchParam) {
      setSearchQuery(searchParam);
    }
    
    if (sortParam) {
      setSortBy(sortParam);
    }
    
    if (collectionParam && collections && collections.length > 0) {
      const collection = collections.find(c => c.slug === collectionParam);
      if (collection) {
        setSelectedCollection(collection.id);
      }
    }
    
    // Handle specific filters like new-arrivals, featured
    if (filterParam === 'featured') {
      setSortBy('featured');
    }
    
    // Handle category/subcategory filters by setting tags
    if (categoryParam || subcategoryParam) {
      const tags = [];
      if (categoryParam) tags.push(categoryParam);
      if (subcategoryParam) tags.push(subcategoryParam);
      // We could use tags for filtering, but for now we'll just set collection
    }
  }, [location, collections]);

  // Products are now filtered on the server side
  const filteredProducts = products || [];

  const availableColors = ["Black", "White", "Nude", "Metallic", "Gold", "Silver", "Brown", "Navy", "Gray"];
  const availableSizes = ["XS", "S", "M", "L", "XL", "XXL", "EU 36", "EU 38", "EU 40", "EU 42", "EU 44", "EU 46"];
  const availableMaterials = ["Cotton", "Silk", "Leather", "Cashmere", "Wool", "Linen", "Denim", "Chiffon", "Satin"];

  const toggleFilter = (filterArray: string[], setFilter: (arr: string[]) => void, value: string) => {
    if (filterArray.includes(value)) {
      setFilter(filterArray.filter(item => item !== value));
    } else {
      setFilter([...filterArray, value]);
    }
  };

  const clearAllFilters = () => {
    setSelectedCollection("all");
    setPriceRange([100, 500]);
    setSelectedColors([]);
    setSelectedSizes([]);
    setSelectedMaterials([]);
  };

  const activeFiltersCount = 
    (selectedCollection !== "all" ? 1 : 0) +
    selectedColors.length +
    selectedSizes.length +
    selectedMaterials.length +
    (priceRange[0] !== 100 || priceRange[1] !== 500 ? 1 : 0);

  const getImageUrl = (imageUrls: string[] | null) => {
    if (imageUrls && imageUrls.length > 0) {
      return imageUrls[0];
    }
    return "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=800"; // Elegant luxury fashion
  };

  const formatPrice = (price: string) => {
    return `GHS ${parseFloat(price).toLocaleString()}`;
  };

  const getColorDots = (colors: string[] | null) => {
    if (!colors || colors.length === 0) return null;
    
    return colors.slice(0, 3).map((color, index) => {
      const colorClass = color === 'black' ? 'bg-gray-900' : 
                        color === 'white' ? 'bg-white' : 
                        color === 'gold' ? 'bg-amber-600' : 
                        'bg-gray-500';
      
      return (
        <div key={index} className={`w-3 h-3 ${colorClass} rounded-full border`}></div>
      );
    });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navigation />
      
      {/* Hero Section */}
      <section className="pt-24 pb-16 bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-display font-light mb-6" data-testid="text-collections-title">
            Our Collections
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto" data-testid="text-collections-subtitle">
            Discover our curated selection of luxury fashion pieces, each crafted with the finest materials and attention to detail
          </p>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="py-6 bg-background border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h2 className="text-lg font-medium">Filters</h2>
              {activeFiltersCount > 0 && (
                <Button variant="ghost" size="sm" onClick={clearAllFilters} data-testid="button-clear-filters">
                  <X className="w-4 h-4 mr-1" />
                  Clear ({activeFiltersCount})
                </Button>
              )}
            </div>
            
            {/* Mobile Filter Toggle */}
            <div className="md:hidden">
              <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
                <SheetTrigger asChild>
                  <Button variant="outline" size="sm" data-testid="button-mobile-filters">
                    <Filter className="w-4 h-4 mr-2" />
                    Filters {activeFiltersCount > 0 && `(${activeFiltersCount})`}
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-80">
                  <SheetHeader>
                    <SheetTitle>Filter Products</SheetTitle>
                  </SheetHeader>
                  <div className="mt-6 space-y-6">
                    {/* Mobile filters content - same as desktop */}
                    <FilterContent 
                      collections={collections}
                      selectedCollection={selectedCollection}
                      setSelectedCollection={setSelectedCollection}
                      priceRange={priceRange}
                      setPriceRange={setPriceRange}
                      selectedColors={selectedColors}
                      selectedSizes={selectedSizes}
                      selectedMaterials={selectedMaterials}
                      availableColors={availableColors}
                      availableSizes={availableSizes}
                      availableMaterials={availableMaterials}
                      toggleFilter={toggleFilter}
                      setSelectedColors={setSelectedColors}
                      setSelectedSizes={setSelectedSizes}
                      setSelectedMaterials={setSelectedMaterials}
                    />
                  </div>
                </SheetContent>
              </Sheet>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-sm text-muted-foreground">
                {filteredProducts.length} products
              </div>
              
              {/* Sort Dropdown */}
              <div className="hidden sm:flex items-center space-x-2">
                <Label className="text-sm font-medium whitespace-nowrap">Sort by:</Label>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Newest</SelectItem>
                    <SelectItem value="name">Name A-Z</SelectItem>
                    <SelectItem value="price-low">Price Low-High</SelectItem>
                    <SelectItem value="price-high">Price High-Low</SelectItem>
                    <SelectItem value="featured">Featured</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Products Grid with Sidebar */}
      <section className="py-16 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-8">
            {/* Desktop Sidebar Filters */}
            <div className="hidden md:block w-64 flex-shrink-0">
              <div className="sticky top-24">
                <Collapsible open={desktopFiltersOpen} onOpenChange={setDesktopFiltersOpen}>
                  <CollapsibleTrigger className="flex items-center justify-between w-full p-3 text-left bg-muted rounded-lg hover:bg-muted/80 transition-colors mb-4" data-testid="button-toggle-filters">
                    <h2 className="text-lg font-medium">Filters</h2>
                    {desktopFiltersOpen ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </CollapsibleTrigger>
                  <CollapsibleContent className="data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:slide-up-1 data-[state=open]:slide-down-1">
                    <FilterContent 
                      collections={collections}
                      selectedCollection={selectedCollection}
                      setSelectedCollection={setSelectedCollection}
                      priceRange={priceRange}
                      setPriceRange={setPriceRange}
                      selectedColors={selectedColors}
                      selectedSizes={selectedSizes}
                      selectedMaterials={selectedMaterials}
                      availableColors={availableColors}
                      availableSizes={availableSizes}
                      availableMaterials={availableMaterials}
                      toggleFilter={toggleFilter}
                      setSelectedColors={setSelectedColors}
                      setSelectedSizes={setSelectedSizes}
                      setSelectedMaterials={setSelectedMaterials}
                    />
                  </CollapsibleContent>
                </Collapsible>
              </div>
            </div>
            
            {/* Products Grid */}
            <div className="flex-1">
          {productsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="bg-muted rounded-lg h-96 mb-4"></div>
                  <div className="h-4 bg-muted rounded mb-2"></div>
                  <div className="h-3 bg-muted rounded w-2/3 mb-2"></div>
                  <div className="h-4 bg-muted rounded w-1/3"></div>
                </div>
              ))}
            </div>
          ) : filteredProducts && filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {filteredProducts.map((product) => (
                <Card key={product.id} className="group cursor-pointer hover-lift" data-testid={`product-${product.id}`}>
                  <div className="relative overflow-hidden rounded-t-lg">
                    <Link href={`/collections/${product.slug}`}>
                      <img 
                        src={getImageUrl(product.imageUrls)} 
                        alt={product.name}
                        className="w-full h-80 object-cover group-hover:scale-105 transition-transform duration-500" 
                        data-testid={`image-product-${product.id}`}
                      />
                    </Link>
                    
                    <button 
                      className="absolute top-4 right-4 p-2 bg-background/80 backdrop-blur-sm rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      data-testid={`button-wishlist-${product.id}`}
                    >
                      <Heart className="w-4 h-4" />
                    </button>

                    <button 
                      className="absolute bottom-4 left-4 right-4 bg-primary text-primary-foreground py-2 px-4 opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0 text-sm"
                      data-testid={`button-add-cart-${product.id}`}
                    >
                      Add to Cart
                    </button>
                  </div>
                  
                  <CardContent className="p-4">
                    <Link href={`/collections/${product.slug}`}>
                      <h3 className="font-display text-lg mb-2 hover:text-accent transition-colors" data-testid={`text-product-name-${product.id}`}>
                        {product.name}
                      </h3>
                    </Link>
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-semibold" data-testid={`text-product-price-${product.id}`}>
                        {formatPrice(product.basePrice)}
                      </span>
                      {product.colors && (
                        <div className="flex space-x-1" data-testid={`colors-product-${product.id}`}>
                          {getColorDots(product.colors)}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <p className="text-muted-foreground text-lg" data-testid="text-no-products">
                {products && products.length > 0 ? "No products match your filters." : "No products available at the moment."}
              </p>
              {activeFiltersCount > 0 && (
                <Button variant="outline" className="mt-4" onClick={clearAllFilters}>
                  Clear all filters
                </Button>
              )}
            </div>
          )}
            </div>
          </div>
        </div>
      </section>


      <Footer />
    </div>
  );
}

// FilterContent Component
interface FilterContentProps {
  collections?: Collection[];
  selectedCollection: string;
  setSelectedCollection: (value: string) => void;
  priceRange: number[];
  setPriceRange: (range: number[]) => void;
  selectedColors: string[];
  selectedSizes: string[];
  selectedMaterials: string[];
  availableColors: string[];
  availableSizes: string[];
  availableMaterials: string[];
  toggleFilter: (filterArray: string[], setFilter: (arr: string[]) => void, value: string) => void;
  setSelectedColors: (colors: string[]) => void;
  setSelectedSizes: (sizes: string[]) => void;
  setSelectedMaterials: (materials: string[]) => void;
}

function FilterContent({
  collections,
  selectedCollection,
  setSelectedCollection,
  priceRange,
  setPriceRange,
  selectedColors,
  selectedSizes,
  selectedMaterials,
  availableColors,
  availableSizes,
  availableMaterials,
  toggleFilter,
  setSelectedColors,
  setSelectedSizes,
  setSelectedMaterials
}: FilterContentProps) {
  return (
    <div className="space-y-6">
      {/* Collections */}
      {collections && collections.length > 0 && (
        <div>
          <Label className="text-sm font-medium mb-3 block">Category</Label>
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="collection-all"
                checked={selectedCollection === "all"}
                onCheckedChange={() => setSelectedCollection("all")}
              />
              <Label htmlFor="collection-all" className="text-sm cursor-pointer">All Collections</Label>
            </div>
            {collections.map((collection) => (
              <div key={collection.id} className="flex items-center space-x-2">
                <Checkbox
                  id={`collection-${collection.id}`}
                  checked={selectedCollection === collection.id}
                  onCheckedChange={() => setSelectedCollection(collection.id)}
                />
                <Label htmlFor={`collection-${collection.id}`} className="text-sm cursor-pointer">
                  {collection.name}
                </Label>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Price Range */}
      <div>
        <Label className="text-sm font-medium mb-3 block">Price Range (GHS)</Label>
        <div className="px-2">
          <Slider
            value={priceRange}
            onValueChange={setPriceRange}
            max={1000}
            min={50}
            step={25}
            className="mb-4"
          />
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>GHS {priceRange[0]}</span>
            <span>GHS {priceRange[1]}</span>
          </div>
        </div>
        <div className="mt-4 space-y-1">
          {[
            { label: "100–200", range: [100, 200] },
            { label: "200–300", range: [200, 300] },
            { label: "300–400", range: [300, 400] },
            { label: "400+", range: [400, 1000] }
          ].map((preset) => (
            <div key={preset.label} className="flex items-center space-x-2">
              <Checkbox
                id={`price-${preset.label}`}
                checked={priceRange[0] === preset.range[0] && priceRange[1] === preset.range[1]}
                onCheckedChange={() => setPriceRange(preset.range)}
              />
              <Label htmlFor={`price-${preset.label}`} className="text-sm cursor-pointer">
                GHS {preset.label}
              </Label>
            </div>
          ))}
        </div>
      </div>

      {/* Colors */}
      <div>
        <Label className="text-sm font-medium mb-3 block">Color</Label>
        <div className="grid grid-cols-3 gap-2">
          {availableColors.map((color) => (
            <div key={color} className="flex items-center space-x-2">
              <Checkbox
                id={`color-${color}`}
                checked={selectedColors.includes(color)}
                onCheckedChange={() => toggleFilter(selectedColors, setSelectedColors, color)}
              />
              <Label htmlFor={`color-${color}`} className="text-xs cursor-pointer">
                {color}
              </Label>
            </div>
          ))}
        </div>
      </div>

      {/* Sizes */}
      <div>
        <Label className="text-sm font-medium mb-3 block">Size</Label>
        <div className="grid grid-cols-3 gap-2">
          {availableSizes.map((size) => (
            <div key={size} className="flex items-center space-x-2">
              <Checkbox
                id={`size-${size}`}
                checked={selectedSizes.includes(size)}
                onCheckedChange={() => toggleFilter(selectedSizes, setSelectedSizes, size)}
              />
              <Label htmlFor={`size-${size}`} className="text-xs cursor-pointer">
                {size}
              </Label>
            </div>
          ))}
        </div>
      </div>

      {/* Materials */}
      <div>
        <Label className="text-sm font-medium mb-3 block">Material</Label>
        <div className="grid grid-cols-2 gap-2">
          {availableMaterials.map((material) => (
            <div key={material} className="flex items-center space-x-2">
              <Checkbox
                id={`material-${material}`}
                checked={selectedMaterials.includes(material)}
                onCheckedChange={() => toggleFilter(selectedMaterials, setSelectedMaterials, material)}
              />
              <Label htmlFor={`material-${material}`} className="text-xs cursor-pointer">
                {material}
              </Label>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
