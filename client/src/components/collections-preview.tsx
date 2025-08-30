import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

interface Collection {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
}

export function CollectionsPreview() {
  const { data: collections, isLoading } = useQuery<Collection[]>({
    queryKey: ["/api/collections"],
  });

  if (isLoading) {
    return (
      <section className="py-24 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-display font-light mb-6">
              Our Collections
            </h2>
          </div>
          <div className="flex items-center justify-center py-16">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
            <span className="ml-3 text-muted-foreground">Loading collections...</span>
          </div>
        </div>
      </section>
    );
  }

  const getCollectionImage = (collection: Collection) => {
    if (collection.imageUrl) return collection.imageUrl;
    
    // Default images based on collection name/slug
    if (collection.slug.includes('for-him') || collection.name.toLowerCase().includes('for him')) {
      return "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=800";
    }
    if (collection.slug.includes('for-her') || collection.name.toLowerCase().includes('for her')) {
      return "https://images.unsplash.com/photo-1494790108755-2616c5e1d7da?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=800";
    }
    if (collection.slug.includes('for-all') || collection.name.toLowerCase().includes('for all')) {
      return "https://images.unsplash.com/photo-1556821840-3a63f95609a7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=800";
    }
    if (collection.slug.includes('new-in')) {
      return "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=800";
    }
    if (collection.slug.includes('essentials')) {
      return "https://images.unsplash.com/photo-1469334031218-e382a71b716b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=800";
    }
    if (collection.slug.includes('signature')) {
      return "https://images.unsplash.com/photo-1509631179647-0177331693ae?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=800";
    }
    return "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=800";
  };

  const getCollectionDescription = (collection: Collection) => {
    if (collection.description) return collection.description;
    
    // Default descriptions based on collection
    if (collection.slug.includes('for-him') || collection.name.toLowerCase().includes('for him')) {
      return "Sophisticated menswear for the modern gentleman";
    }
    if (collection.slug.includes('for-her') || collection.name.toLowerCase().includes('for her')) {
      return "Elegant fashion for the discerning woman";
    }
    if (collection.slug.includes('for-all') || collection.name.toLowerCase().includes('for all')) {
      return "Unisex essentials for every wardrobe";
    }
    if (collection.slug.includes('new-in')) {
      return "Latest arrivals for the modern woman";
    }
    if (collection.slug.includes('essentials')) {
      return "Timeless pieces for every wardrobe";
    }
    if (collection.slug.includes('signature')) {
      return "Exclusive pieces with golden touches";
    }
    return "Discover our latest collection";
  };

  // Show at least 3 collections or all available
  const displayCollections = collections?.slice(0, 3) || [];

  return (
    <section className="py-24 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-display font-light mb-6" data-testid="text-collections-title">
            Our Collections
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto" data-testid="text-collections-description">
            Three distinct collections, each telling its own story of elegance and sophistication
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {displayCollections.map((collection) => (
            <div key={collection.id} className="group cursor-pointer hover-lift" data-testid={`collection-${collection.slug}`}>
              <Link href={`/collections?collection=${collection.slug}`}>
                <div className="relative overflow-hidden rounded-lg h-96">
                  <img 
                    src={getCollectionImage(collection)} 
                    alt={collection.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                    data-testid={`image-collection-${collection.slug}`}
                  />
                  
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                  <div className="absolute bottom-8 left-8 right-8 text-white">
                    <h3 className="text-2xl font-display font-light mb-2" data-testid={`text-collection-name-${collection.slug}`}>
                      {collection.name.toUpperCase()}
                    </h3>
                    <p className="text-sm opacity-90 mb-4" data-testid={`text-collection-desc-${collection.slug}`}>
                      {getCollectionDescription(collection)}
                    </p>
                    <Button 
                      variant="ghost" 
                      className="text-sm border border-white/30 px-6 py-2 hover:bg-white/10 transition-colors text-white"
                      data-testid={`button-explore-${collection.slug}`}
                    >
                      Explore Collection
                    </Button>
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
