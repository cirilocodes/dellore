import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';

interface SearchResult {
  products: any[];
  collections: any[];
}

export function useSearch(query: string, enabled: boolean = true) {
  const [debouncedQuery, setDebouncedQuery] = useState(query);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  const { data, isLoading, error } = useQuery<SearchResult>({
    queryKey: ['/api/search', debouncedQuery],
    enabled: enabled && debouncedQuery.length >= 2,
    staleTime: 5 * 60 * 1000, // 5 minutes
    select: (data) => ({
      products: data?.products || [],
      collections: data?.collections || []
    })
  });

  return {
    results: data,
    isLoading: isLoading && debouncedQuery.length >= 2,
    error,
    hasResults: data && (data.products.length > 0 || data.collections.length > 0),
    isEmpty: data && data.products.length === 0 && data.collections.length === 0
  };
}