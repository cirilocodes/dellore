import { Button } from "@/components/ui/button";
import { ChevronDown } from "lucide-react";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";
import { useEffect, useState } from "react";

export function HeroBrand() {
  const heroRef = useScrollReveal();
  const [scrollY, setScrollY] = useState(0);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  
  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({
        x: (e.clientX - window.innerWidth / 2) / 20,
        y: (e.clientY - window.innerHeight / 2) / 20,
      });
    };

    window.addEventListener('scroll', handleScroll);
    window.addEventListener('mousemove', handleMouseMove);
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);
  
  const scrollToNext = () => {
    window.scrollTo({
      top: window.innerHeight,
      behavior: 'smooth'
    });
  };

  return (
    <section 
      ref={heroRef}
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
    >
      {/* Dynamic Background Layers */}
      <div className="absolute inset-0">
        {/* Base Gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-gray-50 via-white to-gray-100"></div>
        
        {/* Animated Paint Splash Background */}
        <div 
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `url("@assets/WhatsApp Image 2025-09-01 at 21.03.15_06fc6f36_1757257833114.jpg")`,
            backgroundSize: '120% 120%',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            transform: `translate(${mousePosition.x}px, ${mousePosition.y}px) scale(${1 + scrollY * 0.0001})`,
            transition: 'transform 0.1s ease-out',
          }}
        ></div>

        {/* Floating Geometric Elements */}
        <div className="absolute inset-0">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="absolute rounded-full bg-gradient-to-r from-black/5 to-gray-300/10"
              style={{
                width: `${80 + i * 40}px`,
                height: `${80 + i * 40}px`,
                left: `${10 + i * 12}%`,
                top: `${20 + (i % 3) * 25}%`,
                transform: `translate(${mousePosition.x * (i + 1) * 0.1}px, ${mousePosition.y * (i + 1) * 0.1}px) rotate(${scrollY * 0.1 * (i + 1)}deg)`,
                transition: 'transform 0.15s ease-out',
                animationDelay: `${i * 0.2}s`,
              }}
            ></div>
          ))}
        </div>

        {/* Fashion Silhouettes */}
        <div 
          className="absolute top-1/4 right-10 opacity-5"
          style={{
            transform: `translateY(${scrollY * 0.3}px) rotateY(${mousePosition.x * 0.1}deg)`,
          }}
        >
          <img 
            src="https://images.unsplash.com/photo-1566479179817-c2e93c97d5b6?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80" 
            alt=""
            className="w-80 h-96 object-cover"
          />
        </div>

        <div 
          className="absolute bottom-1/4 left-10 opacity-5"
          style={{
            transform: `translateY(${scrollY * -0.2}px) rotateY(${mousePosition.x * -0.1}deg)`,
          }}
        >
          <img 
            src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80" 
            alt=""
            className="w-72 h-80 object-cover"
          />
        </div>
      </div>

      {/* Animated Content */}
      <div className="relative z-10 max-w-6xl mx-auto px-6 text-center">
        {/* Main Headline with Staggered Animation */}
        <div className="fade-in-up mb-12">
          <h1 className="relative">
            {/* Animated Text Layers */}
            <span 
              className="block text-6xl md:text-8xl lg:text-9xl font-display font-light tracking-tight text-black leading-none transform transition-transform duration-700"
              style={{
                transform: `translateX(${mousePosition.x * 0.5}px) translateY(${mousePosition.y * 0.3}px)`,
              }}
            >
              Timeless
            </span>
            
            {/* Floating Letters Effect */}
            <div className="absolute inset-0 pointer-events-none">
              {"Timeless".split("").map((letter, i) => (
                <span
                  key={i}
                  className="absolute opacity-10 text-6xl md:text-8xl lg:text-9xl font-display font-light text-black"
                  style={{
                    left: `${i * 12}%`,
                    transform: `translate(${mousePosition.x * (i + 1) * 0.1}px, ${mousePosition.y * (i + 1) * 0.1}px) rotate(${scrollY * 0.01 * (i + 1)}deg)`,
                    transition: 'transform 0.2s ease-out',
                    animationDelay: `${i * 0.1}s`,
                  }}
                >
                  {letter}
                </span>
              ))}
            </div>
          </h1>
          
          <p 
            className="text-2xl md:text-3xl font-light text-gray-600 mt-8 tracking-wide transform transition-transform duration-500"
            style={{
              transform: `translateY(${scrollY * 0.1}px)`,
            }}
          >
            Fashion reimagined for the modern individual
          </p>
        </div>

        {/* Animated CTA Buttons */}
        <div className="fade-in-up flex flex-col sm:flex-row gap-6 justify-center mb-20">
          <Button 
            className="btn-primary text-lg h-14 px-12 transform transition-all duration-300 hover:scale-105 hover:shadow-2xl"
            data-testid="button-explore-collections"
            onClick={() => window.location.href = '/collections'}
            style={{
              transform: `translateY(${scrollY * 0.05}px)`,
            }}
          >
            <span className="relative z-10">Explore Collection</span>
            <div className="absolute inset-0 bg-gradient-to-r from-black to-gray-800 opacity-0 hover:opacity-100 transition-opacity duration-300 rounded"></div>
          </Button>
          <Button 
            variant="outline"
            className="btn-outline text-lg h-14 px-12 transform transition-all duration-300 hover:scale-105 hover:shadow-2xl backdrop-blur-sm"
            data-testid="button-sign-in"
            onClick={() => window.location.href = '/auth'}
            style={{
              transform: `translateY(${scrollY * -0.05}px)`,
            }}
          >
            <span className="relative z-10">Sign In</span>
          </Button>
        </div>
      </div>

      {/* Enhanced Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 fade-in-up">
        <button 
          onClick={scrollToNext}
          className="group flex flex-col items-center animate-bounce"
          data-testid="button-scroll-indicator"
        >
          <div 
            className="w-px h-16 bg-gradient-to-b from-transparent via-black to-transparent opacity-40 transform transition-transform duration-300 group-hover:scale-y-125"
          ></div>
          <ChevronDown 
            className="w-6 h-6 text-gray-400 hover:text-black transition-all duration-300 transform group-hover:translate-y-1" 
            style={{
              transform: `translateY(${Math.sin(Date.now() * 0.003) * 3}px)`,
            }}
          />
          <span className="text-xs text-gray-400 font-light tracking-widest opacity-60 mt-2 group-hover:opacity-100 transition-opacity">
            DISCOVER
          </span>
        </button>
      </div>

      {/* Parallax Overlay Effect */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(circle at ${50 + mousePosition.x * 0.1}% ${50 + mousePosition.y * 0.1}%, transparent 40%, rgba(0,0,0,0.02) 70%)`,
          transform: `scale(${1 + scrollY * 0.0002})`,
        }}
      ></div>
    </section>
  );
}