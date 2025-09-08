import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { useState, useEffect } from "react";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";

export function BrandVision() {
  const sectionRef = useScrollReveal();
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [scrollY, setScrollY] = useState(0);
  const [isInView, setIsInView] = useState(false);
  
  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    const handleMouseMove = (e: MouseEvent) => {
      const rect = document.getElementById('brand-vision-container')?.getBoundingClientRect();
      if (rect) {
        setMousePosition({
          x: ((e.clientX - rect.left) / rect.width - 0.5) * 30,
          y: ((e.clientY - rect.top) / rect.height - 0.5) * 30,
        });
      }
    };

    window.addEventListener('scroll', handleScroll);
    const container = document.getElementById('brand-vision-container');
    container?.addEventListener('mousemove', handleMouseMove);
    
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.3 }
    );
    
    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      container?.removeEventListener('mousemove', handleMouseMove);
      observer.disconnect();
    };
  }, []);

  return (
    <section 
      ref={sectionRef} 
      className="relative py-32 bg-gradient-to-br from-black via-gray-900 to-black overflow-hidden" 
      id="brand-vision-container"
    >
      {/* Enhanced Dynamic Background Effects */}
      <div className="absolute inset-0">
        {/* Sophisticated Geometric Fashion Elements */}
        {[...Array(15)].map((_, i) => (
          <div
            key={i}
            className="absolute border border-white/8 transition-all duration-500"
            style={{
              width: `${25 + i * 12}px`,
              height: `${60 + i * 15}px`,
              left: `${(i * 7) % 100}%`,
              top: `${(i * 13) % 100}%`,
              transform: `translate(${mousePosition.x * (i + 1) * 0.08}px, ${mousePosition.y * (i + 1) * 0.06}px) rotate(${30 + i * 24}deg) scale(${1 + Math.abs(mousePosition.x + mousePosition.y) * 0.003})`,
              clipPath: i % 4 === 0 
                ? 'polygon(0 0, 100% 25%, 75% 100%, 0% 75%)' 
                : i % 4 === 1
                ? 'polygon(25% 0, 100% 0, 100% 75%, 0% 100%)'
                : i % 4 === 2
                ? 'polygon(0% 25%, 75% 0%, 100% 100%, 25% 100%)'
                : 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',
              opacity: 0.2 + Math.abs(mousePosition.x) * 0.008,
            }}
          />
        ))}
        
        {/* Floating Fashion Elements */}
        {[...Array(8)].map((_, i) => (
          <div
            key={`floating-${i}`}
            className="absolute opacity-10 transition-all duration-1000"
            style={{
              width: `${60 + i * 15}px`,
              height: `${60 + i * 15}px`,
              left: `${(i * 13) % 85}%`,
              top: `${(i * 19) % 80}%`,
              transform: `translate(${mousePosition.x * (i + 1) * 0.08}px, ${mousePosition.y * (i + 1) * 0.06}px) rotate(${scrollY * 0.1 + i * 45}deg)`,
              background: i % 3 === 0 ? 'linear-gradient(45deg, rgba(255,255,255,0.1), rgba(255,255,255,0.05))' : 
                         i % 3 === 1 ? 'linear-gradient(135deg, rgba(255,215,0,0.1), rgba(255,215,0,0.05))' : 
                         'linear-gradient(225deg, rgba(255,255,255,0.05), rgba(255,255,255,0.02))',
              clipPath: i % 2 === 0 ? 'polygon(25% 0%, 100% 0%, 75% 100%, 0% 100%)' : 'circle(50% at 50% 50%)',
            }}
          />
        ))}
        
        {/* Flowing Luxury Light Effects */}
        <div 
          className="absolute inset-0 opacity-10"
          style={{
            background: `radial-gradient(ellipse at ${50 + mousePosition.x * 0.3}% ${50 + mousePosition.y * 0.3}%, rgba(255,215,0,0.2) 0%, rgba(255,255,255,0.1) 30%, transparent 70%)`,
            transform: `scale(${1.1 + scrollY * 0.0001}) rotate(${scrollY * 0.02}deg)`,
          }}
        ></div>

        {/* Interactive Grid Pattern */}
        <div 
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: `linear-gradient(0deg, transparent 48%, rgba(255,255,255,0.1) 50%, transparent 52%), 
                             linear-gradient(90deg, transparent 48%, rgba(255,255,255,0.1) 50%, transparent 52%)`,
            backgroundSize: '40px 40px',
            transform: `translate(${mousePosition.x * 0.1}px, ${mousePosition.y * 0.1}px) rotate(${scrollY * 0.03}deg)`,
          }}
        ></div>
      </div>
      
      <div className="relative max-w-7xl mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-20 items-center">
          {/* Enhanced Content */}
          <div 
            className="space-y-8 text-white transform transition-all duration-1000"
            style={{
              transform: `translateY(${mousePosition.y * 0.08}px) translateX(${mousePosition.x * 0.04}px) ${isInView ? 'scale(1)' : 'scale(0.95)'}`,
              opacity: isInView ? 1 : 0,
            }}
          >
            <div>
              <h2 
                className="text-5xl md:text-6xl font-display font-light mb-8 leading-tight transition-all duration-700"
                style={{
                  transform: `translateX(${mousePosition.x * 0.06}px) ${isInView ? 'translateY(0)' : 'translateY(30px)'}`,
                  opacity: 0.95 + Math.abs(mousePosition.x) * 0.003,
                }}
                data-testid="text-brand-vision-title"
              >
                Crafted with
                <br />
                <em className="text-gray-300">Purpose</em>
              </h2>
              <p 
                className="text-xl text-gray-300 leading-relaxed mb-12 max-w-lg transition-all duration-700 delay-200"
                style={{
                  transform: `translateX(${mousePosition.x * -0.03}px) ${isInView ? 'translateY(0)' : 'translateY(20px)'}`,
                  opacity: isInView ? 1 : 0,
                }}
                data-testid="text-brand-description"
              >
                Every piece tells a story of exceptional craftsmanship, 
                sustainable practices, and timeless design that transcends seasons.
              </p>
            </div>
            
            <div className="space-y-8">
              {[
                {
                  title: "Sustainable Materials",
                  description: "Ethically sourced fabrics and responsible production methods"
                },
                {
                  title: "Artisan Craftsmanship", 
                  description: "Hand-finished details by skilled artisans"
                },
                {
                  title: "Timeless Design",
                  description: "Pieces that transcend seasons and trends"
                }
              ].map((item, i) => (
                <div 
                  key={i}
                  className="flex items-start space-x-6 group cursor-none transition-all duration-700"
                  style={{
                    transform: `translateX(${mousePosition.x * (i + 1) * 0.015}px) translateY(${mousePosition.y * (i + 1) * 0.01}px) ${isInView ? 'translateX(0)' : 'translateX(-20px)'}`,
                    opacity: isInView ? 1 : 0,
                    transitionDelay: `${300 + i * 200}ms`,
                  }}
                  data-testid={`feature-${i === 0 ? 'sustainable' : i === 1 ? 'handcrafted' : 'timeless'}`}
                >
                  <div 
                    className="w-3 h-3 bg-white rounded-full mt-3 flex-shrink-0 transition-all duration-300"
                    style={{
                      transform: `scale(${1 + Math.abs(mousePosition.x + mousePosition.y) * 0.008})`,
                    }}
                  ></div>
                  <div>
                    <h3 className="font-medium text-white mb-3 text-lg">{item.title}</h3>
                    <p className="text-gray-300 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            
            <Button 
              className="bg-white text-black hover:bg-gray-200 px-10 py-4 text-lg font-medium transition-all duration-300 hover:scale-105" 
              data-testid="button-discover-vision"
              style={{
                transform: `translateY(${mousePosition.y * 0.03}px) scale(${1 + Math.abs(mousePosition.x) * 0.008}) ${isInView ? 'translateY(0)' : 'translateY(20px)'}`,
                opacity: isInView ? 1 : 0,
                transitionDelay: '900ms',
              }}
            >
              Discover Our Story
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </div>

          {/* Enhanced Visual Element */}
          <div 
            className="relative transform transition-all duration-1000"
            style={{
              transform: `translateY(${mousePosition.y * -0.06}px) translateX(${mousePosition.x * -0.04}px) rotateY(${mousePosition.x * 0.08}deg) ${isInView ? 'scale(1)' : 'scale(0.9)'}`,
              opacity: isInView ? 1 : 0,
              transitionDelay: '400ms',
            }}
          >
            <div 
              className="aspect-[4/3] relative overflow-hidden bg-gray-900 group"
              style={{
                clipPath: 'polygon(0 0, 85% 0, 100% 15%, 100% 100%, 15% 100%, 0 85%)',
                transform: `scale(${1 + Math.abs(mousePosition.x) * 0.008})`,
              }}
            >
              <img 
                src="@assets/valna-studio-mU88MlEFcoU-unsplash_1757301259920.jpg" 
                alt="Luxury fashion craftsmanship"
                className="w-full h-full object-cover transition-all duration-700 group-hover:scale-110 grayscale group-hover:grayscale-0"
              />
              <div 
                className="absolute inset-0 bg-gradient-to-br from-black/60 via-transparent to-black/30 transition-all duration-300"
                style={{
                  opacity: 0.7 + Math.abs(mousePosition.y) * 0.008,
                }}
              ></div>
              
              {/* Interactive Runway-Style Overlay */}
              <div 
                className="absolute inset-0 opacity-15"
                style={{
                  backgroundImage: `linear-gradient(45deg, transparent 45%, rgba(255,215,0,0.3) 50%, transparent 55%)`,
                  transform: `translateX(${mousePosition.x * 0.3}px) translateY(${mousePosition.y * 0.2}px) rotate(${mousePosition.x * 0.1}deg)`,
                  transition: 'transform 0.2s ease-out',
                }}
              ></div>
            </div>
            
            {/* Enhanced Floating Elements */}
            <div 
              className="absolute -top-10 -right-10 w-32 h-32 bg-white rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 hover:scale-110"
              style={{
                transform: `translate(${mousePosition.x * 0.08}px, ${mousePosition.y * 0.06}px) rotate(${mousePosition.x * 0.3}deg)`,
              }}
            >
              <span className="text-3xl font-display font-light text-black">25+</span>
            </div>
            
            <div 
              className="absolute -bottom-10 -left-10 bg-gradient-to-br from-gray-900 to-black text-white p-8 shadow-2xl transition-all duration-300 hover:scale-105"
              style={{
                clipPath: 'polygon(0 20%, 80% 0, 100% 100%, 20% 100%)',
                transform: `translate(${mousePosition.x * -0.06}px, ${mousePosition.y * -0.04}px) rotate(${mousePosition.x * -0.2}deg)`,
              }}
            >
              <p className="text-lg font-medium mb-2">Years of Excellence</p>
              <p className="text-sm text-gray-300">Crafting Dreams Since 1999</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}