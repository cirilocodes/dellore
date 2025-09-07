import { useScrollReveal } from "@/hooks/use-scroll-reveal";

export function FeaturedCollections() {
  const sectionRef = useScrollReveal();
  
  const collections = [
    {
      title: "New Arrivals",
      description: "Fresh pieces for the season",
      image: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80",
      href: "/collections?filter=new"
    },
    {
      title: "Essential Pieces",
      description: "Timeless wardrobe staples",
      image: "https://images.unsplash.com/photo-1551232864-3f0890e580d9?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80",
      href: "/collections?filter=essentials"
    },
    {
      title: "Evening Wear",
      description: "Sophisticated elegance",
      image: "https://images.unsplash.com/photo-1566479179817-c2e93c97d5b6?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80",
      href: "/collections?filter=evening"
    }
  ];

  return (
    <section ref={sectionRef} className="py-32 bg-gray-50">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-20">
          <h2 className="fade-in-up text-5xl md:text-6xl font-display font-light text-black mb-6">
            Collections
          </h2>
          <p className="fade-in-up text-xl text-gray-600 max-w-2xl mx-auto">
            Discover our carefully curated selections, each piece chosen for its 
            exceptional quality and timeless appeal
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-12">
          {collections.map((collection, index) => (
            <div 
              key={collection.title} 
              className={`fade-in-up group cursor-pointer ${
                index === 0 ? '' : index === 1 ? 'delay-100' : 'delay-200'
              }`}
              style={{ transitionDelay: `${index * 100}ms` }}
              onClick={() => window.location.href = collection.href}
              data-testid={`collection-${collection.title.toLowerCase().replace(' ', '-')}`}
            >
              <div className="relative overflow-hidden mb-6">
                <img 
                  src={collection.image}
                  alt={collection.title}
                  className="w-full h-[400px] object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors duration-300"></div>
              </div>
              <div className="text-center">
                <h3 className="text-2xl font-display font-light text-black mb-2 group-hover:text-gray-600 transition-colors duration-300">
                  {collection.title}
                </h3>
                <p className="text-gray-600">
                  {collection.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}