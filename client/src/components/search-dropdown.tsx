import { useState, useRef, useEffect } from 'react';
import { Link } from 'wouter';
import { Search, Loader2, ArrowRight } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useSearch } from '@/hooks/useSearch';
import { cn } from '@/lib/utils';

interface SearchDropdownProps {
  className?: string;
  placeholder?: string;
  scrolled?: boolean;
}

export function SearchDropdown({ className, placeholder, scrolled }: SearchDropdownProps) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  const { results, isLoading, hasResults } = useSearch(query, isOpen);
  
  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSelectedIndex(-1);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  
  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isOpen || !results) return;
      
      const totalItems = results.products.length + results.collections.length;
      
      switch (event.key) {
        case 'ArrowDown':
          event.preventDefault();
          setSelectedIndex(prev => (prev + 1) % totalItems);
          break;
        case 'ArrowUp':
          event.preventDefault();
          setSelectedIndex(prev => prev <= 0 ? totalItems - 1 : prev - 1);
          break;
        case 'Enter':
          event.preventDefault();
          if (selectedIndex >= 0) {
            // Handle selection
            if (selectedIndex < results.collections.length) {
              const collection = results.collections[selectedIndex];
              window.location.href = `/collections?collection=${collection.slug}`;
            } else {
              const product = results.products[selectedIndex - results.collections.length];
              window.location.href = `/collections/${product.slug}`;
            }
          } else if (query.trim()) {
            window.location.href = `/collections?search=${encodeURIComponent(query.trim())}`;
          }
          setIsOpen(false);
          break;
        case 'Escape':
          setIsOpen(false);
          setSelectedIndex(-1);
          inputRef.current?.blur();
          break;
      }
    };
    
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, results, selectedIndex, query]);
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    setIsOpen(value.length >= 2);
    setSelectedIndex(-1);
  };
  
  const handleInputFocus = () => {
    if (query.length >= 2) {
      setIsOpen(true);
    }
  };
  
  const formatPrice = (price: string) => {
    return `GH₵${parseFloat(price).toLocaleString()}`;
  };
  
  const getImageUrl = (imageUrls: string[] | null) => {
    if (imageUrls && imageUrls.length > 0) {
      return imageUrls[0];
    }
    return "https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=400";
  };
  
  return (
    <div className={cn("relative w-full", className)} ref={dropdownRef}>
      <div className="relative">
        <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 ${
          scrolled ? 'text-gray-300' : 'text-gray-400'
        }`} />
        <Input
          ref={inputRef}
          placeholder={placeholder || "Search for products, brands, and more..."}
          value={query}
          onChange={handleInputChange}
          onFocus={handleInputFocus}
          className={`pl-10 pr-4 py-2 w-full rounded-full border-0 transition-all duration-300 ${
            scrolled 
              ? 'bg-white/10 text-white placeholder:text-gray-300 focus:bg-white/20' 
              : 'bg-white/20 text-white placeholder:text-gray-200 focus:bg-white/30'
          } focus:ring-1 focus:ring-white/50`}
          data-testid="search-input"
        />
        {isLoading && (
          <Loader2 className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 animate-spin" />
        )}
      </div>
      
      {/* Search Results Dropdown */}
      {isOpen && query.length >= 2 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto">
          {isLoading ? (
            <div className="p-4 text-center text-gray-500">
              <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2" />
              Searching...
            </div>
          ) : hasResults ? (
            <div>
              {/* Collections */}
              {results!.collections.length > 0 && (
                <div className="border-b border-gray-100 dark:border-gray-700">
                  <div className="px-4 py-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Collections
                  </div>
                  {results!.collections.map((collection, index) => (
                    <Link
                      key={collection.id}
                      href={`/collections?collection=${collection.slug}`}
                      className={cn(
                        "block px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors",
                        selectedIndex === index && "bg-gray-50 dark:bg-gray-800"
                      )}
                      onClick={() => setIsOpen(false)}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white">
                            {collection.name}
                          </div>
                          {collection.description && (
                            <div className="text-sm text-gray-500 dark:text-gray-400 truncate">
                              {collection.description}
                            </div>
                          )}
                        </div>
                        <ArrowRight className="w-4 h-4 text-gray-400" />
                      </div>
                    </Link>
                  ))}
                </div>
              )}
              
              {/* Products */}
              {results!.products.length > 0 && (
                <div>
                  <div className="px-4 py-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Products
                  </div>
                  {results!.products.map((product, index) => (
                    <Link
                      key={product.id}
                      href={`/collections/${product.slug}`}
                      className={cn(
                        "block px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors",
                        selectedIndex === index + results!.collections.length && "bg-gray-50 dark:bg-gray-800"
                      )}
                      onClick={() => setIsOpen(false)}
                    >
                      <div className="flex items-center space-x-3">
                        <img
                          src={getImageUrl(product.imageUrls)}
                          alt={product.name}
                          className="w-12 h-12 object-cover rounded-md flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-gray-900 dark:text-white truncate">
                            {product.name}
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            {formatPrice(product.basePrice)}
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
                      </div>
                    </Link>
                  ))}
                </div>
              )}
              
              {/* View All Results */}
              {query.trim() && (
                <div className="border-t border-gray-100 dark:border-gray-700">
                  <Link
                    href={`/collections?search=${encodeURIComponent(query.trim())}`}
                    className="block px-4 py-3 text-center text-sm font-medium text-blue-600 hover:text-blue-500 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                    onClick={() => setIsOpen(false)}
                  >
                    View all results for "{query}"
                  </Link>
                </div>
              )}
            </div>
          ) : (
            <div className="p-4 text-center text-gray-500">
              <Search className="w-8 h-8 mx-auto mb-2 text-gray-300" />
              <p className="text-sm">No results found for "{query}"</p>
              <p className="text-xs text-gray-400 mt-1">Try searching for different keywords</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}