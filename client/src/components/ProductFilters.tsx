import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { 
  ChevronDown, 
  ChevronUp, 
  Filter, 
  X, 
  Star,
  Palette,
  Tag,
  Shirt,
  DollarSign,
  Users,
  Calendar,
  Sparkles
} from "lucide-react";
import { cn } from "@/lib/utils";

interface FilterOptions {
  categories: string[];
  subcategories: string[];
  brands: string[];
  colors: string[];
  sizes: string[];
  materials: string[];
  tags: string[];
  genders: string[];
  ageGroups: string[];
  seasons: string[];
  styles: string[];
  priceRange: { min: number; max: number };
  ratingRange: { min: number; max: number };
}

export interface ProductFilters {
  categories?: string[];
  subcategories?: string[];
  brands?: string[];
  colors?: string[];
  sizes?: string[];
  materials?: string[];
  tags?: string[];
  gender?: string;
  ageGroup?: string;
  season?: string;
  style?: string;
  priceMin?: number;
  priceMax?: number;
  rating?: number;
  onSale?: boolean;
  inStock?: boolean;
  sortBy?: string;
}

interface ProductFiltersProps {
  filters: ProductFilters;
  onFiltersChange: (filters: ProductFilters) => void;
  className?: string;
  showAppliedFilters?: boolean;
}

const FilterSection = ({ 
  title, 
  icon, 
  children, 
  defaultOpen = false,
  count 
}: { 
  title: string; 
  icon: React.ReactNode; 
  children: React.ReactNode; 
  defaultOpen?: boolean;
  count?: number;
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <CollapsibleTrigger asChild>
        <Button variant="ghost" className="flex w-full justify-between p-0 h-auto">
          <div className="flex items-center gap-2">
            {icon}
            <span className="font-medium text-sm">{title}</span>
            {count !== undefined && count > 0 && (
              <Badge variant="secondary" className="text-xs">
                {count}
              </Badge>
            )}
          </div>
          {isOpen ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent className="mt-3">
        {children}
      </CollapsibleContent>
    </Collapsible>
  );
};

export function ProductFilters({ 
  filters, 
  onFiltersChange, 
  className,
  showAppliedFilters = true 
}: ProductFiltersProps) {
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000]);
  const [ratingValue, setRatingValue] = useState<number>(0);

  // Fetch filter options from API
  const { data: filterOptions, isLoading } = useQuery<FilterOptions>({
    queryKey: ["/api/products/filter-options"],
  });

  // Update price range when filter options load
  useEffect(() => {
    if (filterOptions?.priceRange) {
      setPriceRange([
        filters.priceMin || filterOptions.priceRange.min,
        filters.priceMax || filterOptions.priceRange.max
      ]);
    }
  }, [filterOptions, filters.priceMin, filters.priceMax]);

  const updateFilter = (key: keyof ProductFilters, value: any) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const toggleArrayFilter = (key: keyof ProductFilters, value: string) => {
    const currentArray = (filters[key] as string[]) || [];
    const newArray = currentArray.includes(value)
      ? currentArray.filter(item => item !== value)
      : [...currentArray, value];
    
    updateFilter(key, newArray.length > 0 ? newArray : undefined);
  };

  const clearAllFilters = () => {
    onFiltersChange({});
    setPriceRange([filterOptions?.priceRange.min || 0, filterOptions?.priceRange.max || 1000]);
    setRatingValue(0);
  };

  const getAppliedFiltersCount = () => {
    let count = 0;
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (Array.isArray(value) && value.length > 0) count++;
        else if (!Array.isArray(value)) count++;
      }
    });
    return count;
  };

  const appliedFiltersCount = getAppliedFiltersCount();

  if (isLoading) {
    return (
      <Card className={cn("w-full", className)}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                <div className="space-y-2">
                  <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={cn("space-y-4", className)}>
      {/* Applied Filters */}
      {showAppliedFilters && appliedFiltersCount > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">
                Applied Filters ({appliedFiltersCount})
              </CardTitle>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={clearAllFilters}
                className="h-auto p-1 text-xs"
              >
                Clear All
              </Button>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="flex flex-wrap gap-2">
              {filters.categories?.map(category => (
                <Badge key={category} variant="outline" className="gap-1">
                  {category}
                  <X 
                    className="h-3 w-3 cursor-pointer" 
                    onClick={() => toggleArrayFilter('categories', category)}
                  />
                </Badge>
              ))}
              {filters.brands?.map(brand => (
                <Badge key={brand} variant="outline" className="gap-1">
                  {brand}
                  <X 
                    className="h-3 w-3 cursor-pointer" 
                    onClick={() => toggleArrayFilter('brands', brand)}
                  />
                </Badge>
              ))}
              {filters.colors?.map(color => (
                <Badge key={color} variant="outline" className="gap-1">
                  <div 
                    className="w-3 h-3 rounded-full border"
                    style={{ backgroundColor: color.toLowerCase() }}
                  />
                  {color}
                  <X 
                    className="h-3 w-3 cursor-pointer" 
                    onClick={() => toggleArrayFilter('colors', color)}
                  />
                </Badge>
              ))}
              {filters.sizes?.map(size => (
                <Badge key={size} variant="outline" className="gap-1">
                  {size}
                  <X 
                    className="h-3 w-3 cursor-pointer" 
                    onClick={() => toggleArrayFilter('sizes', size)}
                  />
                </Badge>
              ))}
              {filters.gender && (
                <Badge variant="outline" className="gap-1">
                  {filters.gender}
                  <X 
                    className="h-3 w-3 cursor-pointer" 
                    onClick={() => updateFilter('gender', undefined)}
                  />
                </Badge>
              )}
              {filters.onSale && (
                <Badge variant="outline" className="gap-1">
                  On Sale
                  <X 
                    className="h-3 w-3 cursor-pointer" 
                    onClick={() => updateFilter('onSale', undefined)}
                  />
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filters
            </div>
            {appliedFiltersCount > 0 && (
              <Badge variant="secondary">
                {appliedFiltersCount}
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Quick Filters */}
          <div className="space-y-3">
            <h4 className="font-medium text-sm flex items-center gap-2">
              <Sparkles className="h-4 w-4" />
              Quick Filters
            </h4>
            <div className="flex flex-wrap gap-2">
              <Button
                variant={filters.onSale ? "default" : "outline"}
                size="sm"
                onClick={() => updateFilter('onSale', filters.onSale ? undefined : true)}
                data-testid="filter-on-sale"
              >
                On Sale
              </Button>
              <Button
                variant={filters.inStock ? "default" : "outline"}
                size="sm"
                onClick={() => updateFilter('inStock', filters.inStock ? undefined : true)}
                data-testid="filter-in-stock"
              >
                In Stock
              </Button>
            </div>
          </div>

          <Separator />

          {/* Price Range */}
          <FilterSection
            title="Price Range"
            icon={<DollarSign className="h-4 w-4" />}
            defaultOpen={true}
          >
            <div className="space-y-4">
              <Slider
                value={priceRange}
                onValueChange={setPriceRange}
                onValueCommit={(value) => {
                  updateFilter('priceMin', value[0]);
                  updateFilter('priceMax', value[1]);
                }}
                max={filterOptions?.priceRange.max || 1000}
                min={filterOptions?.priceRange.min || 0}
                step={10}
                className="w-full"
                data-testid="slider-price-range"
              />
              <div className="flex items-center gap-2 text-sm">
                <Input
                  type="number"
                  value={priceRange[0]}
                  onChange={(e) => {
                    const value = Number(e.target.value);
                    setPriceRange([value, priceRange[1]]);
                    updateFilter('priceMin', value);
                  }}
                  className="w-20 h-8"
                  min={0}
                />
                <span>to</span>
                <Input
                  type="number"
                  value={priceRange[1]}
                  onChange={(e) => {
                    const value = Number(e.target.value);
                    setPriceRange([priceRange[0], value]);
                    updateFilter('priceMax', value);
                  }}
                  className="w-20 h-8"
                  min={0}
                />
                <span className="text-muted-foreground">GH₵</span>
              </div>
            </div>
          </FilterSection>

          <Separator />

          {/* Rating Filter */}
          <FilterSection
            title="Customer Rating"
            icon={<Star className="h-4 w-4" />}
          >
            <div className="space-y-3">
              {[4, 3, 2, 1].map((rating) => (
                <div key={rating} className="flex items-center space-x-2">
                  <Checkbox
                    id={`rating-${rating}`}
                    checked={filters.rating === rating}
                    onCheckedChange={(checked) => {
                      updateFilter('rating', checked ? rating : undefined);
                    }}
                    data-testid={`checkbox-rating-${rating}`}
                  />
                  <label 
                    htmlFor={`rating-${rating}`} 
                    className="flex items-center gap-1 text-sm cursor-pointer"
                  >
                    <div className="flex">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={cn(
                            "w-3 h-3",
                            i < rating 
                              ? "text-yellow-500 fill-yellow-500" 
                              : "text-gray-300"
                          )}
                        />
                      ))}
                    </div>
                    <span>& Up</span>
                  </label>
                </div>
              ))}
            </div>
          </FilterSection>

          <Separator />

          {/* Categories */}
          {filterOptions?.categories && filterOptions.categories.length > 0 && (
            <>
              <FilterSection
                title="Categories"
                icon={<Tag className="h-4 w-4" />}
                count={filters.categories?.length}
              >
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {filterOptions.categories.map((category) => (
                    <div key={category} className="flex items-center space-x-2">
                      <Checkbox
                        id={`category-${category}`}
                        checked={filters.categories?.includes(category) || false}
                        onCheckedChange={() => toggleArrayFilter('categories', category)}
                        data-testid={`checkbox-category-${category}`}
                      />
                      <label 
                        htmlFor={`category-${category}`} 
                        className="text-sm cursor-pointer flex-1"
                      >
                        {category}
                      </label>
                    </div>
                  ))}
                </div>
              </FilterSection>
              <Separator />
            </>
          )}

          {/* Brands */}
          {filterOptions?.brands && filterOptions.brands.length > 0 && (
            <>
              <FilterSection
                title="Brands"
                icon={<Sparkles className="h-4 w-4" />}
                count={filters.brands?.length}
              >
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {filterOptions.brands.map((brand) => (
                    <div key={brand} className="flex items-center space-x-2">
                      <Checkbox
                        id={`brand-${brand}`}
                        checked={filters.brands?.includes(brand) || false}
                        onCheckedChange={() => toggleArrayFilter('brands', brand)}
                        data-testid={`checkbox-brand-${brand}`}
                      />
                      <label 
                        htmlFor={`brand-${brand}`} 
                        className="text-sm cursor-pointer flex-1"
                      >
                        {brand}
                      </label>
                    </div>
                  ))}
                </div>
              </FilterSection>
              <Separator />
            </>
          )}

          {/* Colors */}
          {filterOptions?.colors && filterOptions.colors.length > 0 && (
            <>
              <FilterSection
                title="Colors"
                icon={<Palette className="h-4 w-4" />}
                count={filters.colors?.length}
              >
                <div className="grid grid-cols-2 gap-2">
                  {filterOptions.colors.map((color) => (
                    <div key={color} className="flex items-center space-x-2">
                      <Checkbox
                        id={`color-${color}`}
                        checked={filters.colors?.includes(color) || false}
                        onCheckedChange={() => toggleArrayFilter('colors', color)}
                        data-testid={`checkbox-color-${color}`}
                      />
                      <label 
                        htmlFor={`color-${color}`} 
                        className="text-sm cursor-pointer flex items-center gap-2"
                      >
                        <div 
                          className="w-4 h-4 rounded-full border border-gray-300"
                          style={{ backgroundColor: color.toLowerCase() }}
                        />
                        {color}
                      </label>
                    </div>
                  ))}
                </div>
              </FilterSection>
              <Separator />
            </>
          )}

          {/* Sizes */}
          {filterOptions?.sizes && filterOptions.sizes.length > 0 && (
            <>
              <FilterSection
                title="Sizes"
                icon={<Shirt className="h-4 w-4" />}
                count={filters.sizes?.length}
              >
                <div className="grid grid-cols-3 gap-2">
                  {filterOptions.sizes.map((size) => (
                    <Button
                      key={size}
                      variant={filters.sizes?.includes(size) ? "default" : "outline"}
                      size="sm"
                      onClick={() => toggleArrayFilter('sizes', size)}
                      className="h-8 text-xs"
                      data-testid={`button-size-${size}`}
                    >
                      {size}
                    </Button>
                  ))}
                </div>
              </FilterSection>
              <Separator />
            </>
          )}

          {/* Gender */}
          {filterOptions?.genders && filterOptions.genders.length > 0 && (
            <>
              <FilterSection
                title="Gender"
                icon={<Users className="h-4 w-4" />}
              >
                <div className="space-y-2">
                  {filterOptions.genders.map((gender) => (
                    <div key={gender} className="flex items-center space-x-2">
                      <Checkbox
                        id={`gender-${gender}`}
                        checked={filters.gender === gender}
                        onCheckedChange={(checked) => {
                          updateFilter('gender', checked ? gender : undefined);
                        }}
                        data-testid={`checkbox-gender-${gender}`}
                      />
                      <label 
                        htmlFor={`gender-${gender}`} 
                        className="text-sm cursor-pointer flex-1 capitalize"
                      >
                        {gender}
                      </label>
                    </div>
                  ))}
                </div>
              </FilterSection>
              <Separator />
            </>
          )}

          {/* Season */}
          {filterOptions?.seasons && filterOptions.seasons.length > 0 && (
            <FilterSection
              title="Season"
              icon={<Calendar className="h-4 w-4" />}
            >
              <div className="grid grid-cols-2 gap-2">
                {filterOptions.seasons.map((season) => (
                  <Button
                    key={season}
                    variant={filters.season === season ? "default" : "outline"}
                    size="sm"
                    onClick={() => updateFilter('season', filters.season === season ? undefined : season)}
                    className="h-8 text-xs capitalize"
                    data-testid={`button-season-${season}`}
                  >
                    {season}
                  </Button>
                ))}
              </div>
            </FilterSection>
          )}
        </CardContent>
      </Card>
    </div>
  );
}