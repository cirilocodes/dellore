import { useScrollReveal } from "@/hooks/use-scroll-reveal";
import { useEffect, useState } from "react";

export function FeaturedCollections() {
  const sectionRef = useScrollReveal();
  const [scrollY, setScrollY] = useState(0);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  
  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({
        x: (e.clientX - window.innerWidth / 2) / 50,
        y: (e.clientY - window.innerHeight / 2) / 50,
      });
    };

    window.addEventListener('scroll', handleScroll);
    window.addEventListener('mousemove', handleMouseMove);
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);
  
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
    <section ref={sectionRef} className="relative py-32 bg-gradient-to-br from-gray-50 via-white to-gray-100 overflow-hidden">
      {/* Vibrant Dynamic Background */}
      <div className="absolute inset-0">
        {/* Colorful Animated Shapes */}
        {[...Array(15)].map((_, i) => {
          const colors = [
            'from-pink-400/15 via-purple-500/10 to-indigo-600/5',
            'from-emerald-400/15 via-teal-500/10 to-cyan-600/5',
            'from-amber-400/15 via-orange-500/10 to-red-600/5',
            'from-blue-400/15 via-indigo-500/10 to-purple-600/5',
            'from-rose-400/15 via-pink-500/10 to-violet-600/5',
            'from-lime-400/15 via-green-500/10 to-emerald-600/5'
          ];
          const shapes = ['rounded-full', 'rounded-2xl', 'rounded-3xl', 'rounded-xl'];
          return (
            <div
              key={i}
              className={`absolute bg-gradient-to-br ${colors[i % colors.length]} ${shapes[i % shapes.length]} animate-rotate-float`}
              style={{
                width: `${80 + i * 30}px`,
                height: `${80 + i * 30}px`,
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                transform: `translate(${mousePosition.x * (i + 1) * 0.3}px, ${mousePosition.y * (i + 1) * 0.3}px) rotate(${scrollY * 0.1 * (i + 1)}deg) scale(${1 + Math.sin(Date.now() * 0.001 + i) * 0.15})`,
                transition: 'transform 0.15s ease-out',
                animationDelay: `${i * 0.1}s`,
                filter: `blur(${0.5 + (i % 3) * 0.5}px) hue-rotate(${(Date.now() * 0.05 + i * 20) % 360}deg)`,
              }}
            ></div>
          );
        })}
        
        {/* Enhanced Paint splash with color overlay */}
        <div 
          className="absolute top-0 right-0 w-2/5 h-full opacity-10"
          style={{
            backgroundImage: `url("@assets/WhatsApp Image 2025-09-01 at 21.03.15_06fc6f36_1757257833114.jpg")`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            transform: `translateY(${scrollY * 0.15}px) scale(${1 + scrollY * 0.0002}) rotate(${scrollY * 0.02}deg)`,
            filter: `hue-rotate(${(Date.now() * 0.03) % 360}deg) saturate(1.2)`,
          }}
        ></div>
        
        {/* Flowing Color Waves */}
        <div 
          className="absolute bottom-0 left-0 w-full h-1/2 opacity-5"
          style={{
            background: `linear-gradient(45deg, 
              hsl(${(Date.now() * 0.05) % 360}, 60%, 80%) 0%, 
              hsl(${(Date.now() * 0.03 + 120) % 360}, 60%, 85%) 50%, 
              hsl(${(Date.now() * 0.07 + 240) % 360}, 60%, 90%) 100%)`,
            transform: `translateY(${scrollY * 0.08}px) skewY(${Math.sin(scrollY * 0.01) * 2}deg)`,
            borderRadius: '50% 50% 0 0',
          }}
        ></div>
      </div>

      <div className="relative max-w-7xl mx-auto px-6">
        <div className="text-center mb-20">
          <h2 
            className="fade-in-up text-5xl md:text-6xl font-display font-light text-black mb-6 transform transition-all duration-700"
            style={{
              transform: `translateY(${scrollY * 0.02}px)`,
            }}
          >
            Collections
          </h2>
          <p 
            className="fade-in-up text-xl text-gray-600 max-w-2xl mx-auto transform transition-all duration-700 delay-200"
            style={{
              transform: `translateY(${scrollY * 0.01}px)`,
            }}
          >
            Discover our carefully curated selections, each piece chosen for its 
            exceptional quality and timeless appeal
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-12">
          {collections.map((collection, index) => (
            <div 
              key={collection.title} 
              className="group cursor-pointer transform transition-all duration-700"
              style={{ 
                transitionDelay: `${index * 150}ms`,
                transform: `translateY(${scrollY * 0.03 * (index + 1)}px) rotateY(${mousePosition.x * 0.1}deg)`,
              }}
              onClick={() => window.location.href = collection.href}
              data-testid={`collection-${collection.title.toLowerCase().replace(' ', '-')}`}
            >
              <div className="relative overflow-hidden rounded-2xl shadow-xl">
                {/* Dynamic hover effect */}
                <div 
                  className="absolute inset-0 bg-gradient-to-br from-black/0 to-black/30 opacity-0 group-hover:opacity-100 transition-all duration-500 z-10"
                  style={{
                    background: `linear-gradient(135deg, transparent 0%, rgba(0,0,0,0.1) 50%, rgba(0,0,0,0.3) 100%)`,
                  }}
                ></div>
                
                <img 
                  src={collection.image}
                  alt={collection.title}
                  className="w-full h-[400px] object-cover transition-all duration-700 group-hover:scale-110"
                  style={{
                    transform: `scale(${1 + Math.sin(scrollY * 0.001 + index) * 0.02})`,
                  }}
                />
                
                {/* Floating overlay content */}
                <div className="absolute inset-0 flex items-end p-8 z-20">
                  <div 
                    className="transform transition-all duration-500 group-hover:translate-y-0 translate-y-4"
                    style={{
                      transform: `translateY(${mousePosition.y * 0.2}px)`,
                    }}
                  >
                    <h3 className="text-2xl font-display font-light text-white mb-2 drop-shadow-lg group-hover:text-gray-100 transition-colors duration-300">
                      {collection.title}
                    </h3>
                    <p className="text-white/80 drop-shadow-sm group-hover:text-white transition-colors duration-300">
                      {collection.description}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}