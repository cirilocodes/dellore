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
      {/* Bold Fashion Background */}
      <div className="absolute inset-0">
        {/* Sharp Geometric Elements */}
        {[...Array(10)].map((_, i) => {
          const effects = [
            'from-black/20 via-gray-800/15 to-white/5',
            'from-white/15 via-gray-200/10 to-black/3',
            'from-amber-700/12 via-yellow-600/8 to-gold/4',
            'from-gray-900/18 via-slate-600/12 to-gray-400/6'
          ];
          return (
            <div
              key={i}
              className={`absolute bg-gradient-to-br ${effects[i % effects.length]} transition-all duration-500`}
              style={{
                width: `${60 + i * 20}px`,
                height: `${200 + i * 30}px`,
                left: `${5 + i * 10}%`,
                top: `${Math.random() * 80}%`,
                transform: `translate(${mousePosition.x * (i + 1) * 0.2}px, ${mousePosition.y * (i + 1) * 0.15}px) rotate(${scrollY * 0.08 * (i + 1) + (i * 30)}deg) skew(${Math.sin(Date.now() * 0.001 + i) * 5}deg)`,
                transition: 'transform 0.2s ease-out',
                clipPath: i % 3 === 0 
                  ? 'polygon(0 0, 100% 20%, 80% 100%, 0% 80%)' 
                  : i % 3 === 1
                  ? 'polygon(20% 0, 100% 0, 100% 80%, 0% 100%)'
                  : 'polygon(0 20%, 80% 0, 100% 100%, 20% 100%)',
                filter: 'blur(0.5px) contrast(1.1)',
              }}
            ></div>
          );
        })}
        
        {/* Enhanced Paint Splash with Monochrome Effect */}
        <div 
          className="absolute top-0 right-0 w-1/2 h-full opacity-8"
          style={{
            backgroundImage: `url("@assets/WhatsApp Image 2025-09-01 at 21.03.15_06fc6f36_1757257833114.jpg")`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            transform: `translateY(${scrollY * 0.12}px) scale(${1 + scrollY * 0.0003}) rotate(${scrollY * 0.03}deg)`,
            filter: 'grayscale(60%) contrast(1.3) brightness(0.8)',
          }}
        ></div>
        
        {/* Fashion Runway Lines */}
        <div 
          className="absolute inset-0 opacity-3"
          style={{
            backgroundImage: `linear-gradient(0deg, transparent 48%, rgba(0,0,0,0.1) 49%, rgba(255,255,255,0.1) 50%, rgba(0,0,0,0.1) 51%, transparent 52%)`,
            backgroundSize: '1px 40px',
            transform: `translateX(${mousePosition.x * 0.5}px) skewX(${Math.sin(scrollY * 0.01) * 1}deg)`,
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