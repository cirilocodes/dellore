import { useScrollReveal } from "@/hooks/use-scroll-reveal";
import { useEffect, useState } from "react";

export function BrandVision() {
  const sectionRef = useScrollReveal();
  const [scrollY, setScrollY] = useState(0);
  const [isInView, setIsInView] = useState(false);
  
  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.3 }
    );
    
    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      observer.disconnect();
    };
  }, []);
  
  return (
    <section ref={sectionRef} className="relative py-32 bg-gradient-to-br from-white via-gray-50 to-white overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0">
        <div 
          className="absolute top-20 right-10 w-96 h-96 bg-gradient-to-br from-black/5 to-transparent rounded-full blur-3xl"
          style={{
            transform: `translateY(${scrollY * 0.1}px) rotate(${scrollY * 0.05}deg)`,
          }}
        ></div>
        <div 
          className="absolute bottom-20 left-10 w-80 h-80 bg-gradient-to-br from-gray-300/10 to-transparent rounded-full blur-2xl"
          style={{
            transform: `translateY(${scrollY * -0.15}px) rotate(${scrollY * -0.03}deg)`,
          }}
        ></div>
      </div>
      
      <div className="relative max-w-7xl mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-20 items-center">
          <div 
            className="fade-in-left transform transition-all duration-1000"
            style={{
              transform: isInView ? 'translateX(0) scale(1)' : 'translateX(-50px) scale(0.95)',
              opacity: isInView ? 1 : 0,
            }}
          >
            <h2 
              className="text-5xl md:text-6xl font-display font-light text-black mb-8 leading-tight transform transition-all duration-700"
              style={{
                transform: `translateY(${isInView ? 0 : 30}px)`,
              }}
            >
              Crafted with
              <br />
              <em className="text-gray-500">Purpose</em>
            </h2>
            <p 
              className="text-xl text-gray-600 leading-relaxed mb-12 max-w-lg transform transition-all duration-700 delay-200"
              style={{
                transform: `translateY(${isInView ? 0 : 20}px)`,
                opacity: isInView ? 1 : 0,
              }}
              data-testid="text-brand-description"
            >
              Every piece tells a story of exceptional craftsmanship, 
              sustainable practices, and timeless design that transcends seasons.
            </p>
            
            <div className="space-y-6">
              <div 
                className="flex items-start space-x-4 transform transition-all duration-700 delay-300"
                style={{
                  transform: `translateX(${isInView ? 0 : -20}px)`,
                  opacity: isInView ? 1 : 0,
                }}
                data-testid="feature-handcrafted"
              >
                <div className="w-1 h-1 bg-black rounded-full mt-3"></div>
                <div>
                  <h3 className="font-medium text-black mb-2">Sustainable Materials</h3>
                  <p className="text-gray-600">Ethically sourced fabrics and responsible production methods</p>
                </div>
              </div>
              <div 
                className="flex items-start space-x-4 transform transition-all duration-700 delay-500"
                style={{
                  transform: `translateX(${isInView ? 0 : -20}px)`,
                  opacity: isInView ? 1 : 0,
                }}
                data-testid="feature-sustainable"
              >
                <div className="w-1 h-1 bg-black rounded-full mt-3"></div>
                <div>
                  <h3 className="font-medium text-black mb-2">Artisan Craftsmanship</h3>
                  <p className="text-gray-600">Hand-finished details by skilled artisans</p>
                </div>
              </div>
              <div 
                className="flex items-start space-x-4 transform transition-all duration-700 delay-700"
                style={{
                  transform: `translateX(${isInView ? 0 : -20}px)`,
                  opacity: isInView ? 1 : 0,
                }}
                data-testid="feature-timeless"
              >
                <div className="w-1 h-1 bg-black rounded-full mt-3"></div>
                <div>
                  <h3 className="font-medium text-black mb-2">Timeless Design</h3>
                  <p className="text-gray-600">Classic silhouettes with contemporary touches</p>
                </div>
              </div>
            </div>
          </div>

          <div 
            className="fade-in-right transform transition-all duration-1000 delay-300"
            style={{
              transform: isInView ? 'translateX(0) rotateY(0deg) scale(1)' : 'translateX(50px) rotateY(5deg) scale(0.95)',
              opacity: isInView ? 1 : 0,
            }}
          >
            <div className="relative group">
              {/* Main Image with Parallax */}
              <div className="relative overflow-hidden rounded-2xl shadow-2xl">
                <img 
                  src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" 
                  alt="Luxury fashion craftsmanship" 
                  className="w-full h-[600px] object-cover transform transition-all duration-700 group-hover:scale-110"
                  style={{
                    transform: `translateY(${scrollY * 0.05}px)`,
                  }}
                  data-testid="image-brand-vision"
                />
                {/* Overlay Effect */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500"></div>
              </div>
              
              {/* Floating Fashion Elements */}
              <div 
                className="absolute -top-8 -right-8 w-32 h-32 opacity-20"
                style={{
                  transform: `rotate(${scrollY * 0.1}deg) translateY(${Math.sin(scrollY * 0.01) * 10}px)`,
                }}
              >
                <img 
                  src="https://images.unsplash.com/photo-1566479179817-c2e93c97d5b6?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80" 
                  alt="" 
                  className="w-full h-full object-cover rounded-full shadow-xl"
                />
              </div>
              
              <div 
                className="absolute -bottom-6 -left-6 w-24 h-24 opacity-15"
                style={{
                  transform: `rotate(${scrollY * -0.08}deg) translateY(${Math.cos(scrollY * 0.01) * 8}px)`,
                }}
              >
                <img 
                  src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80" 
                  alt="" 
                  className="w-full h-full object-cover rounded-lg shadow-lg"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}