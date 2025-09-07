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

        {/* Vibrant Floating Elements */}
        <div className="absolute inset-0">
          {[...Array(12)].map((_, i) => {
            const colors = [
              'from-pink-400/20 via-purple-500/15 to-indigo-600/10',
              'from-emerald-400/20 via-teal-500/15 to-cyan-600/10',
              'from-amber-400/20 via-orange-500/15 to-red-600/10',
              'from-violet-400/20 via-purple-500/15 to-fuchsia-600/10',
              'from-blue-400/20 via-indigo-500/15 to-purple-600/10',
              'from-rose-400/20 via-pink-500/15 to-red-600/10'
            ];
            const shapes = ['rounded-full', 'rounded-2xl', 'rounded-3xl'];
            return (
              <div
                key={i}
                className={`absolute bg-gradient-to-br ${colors[i % colors.length]} ${shapes[i % shapes.length]} animate-morphing-glow`}
                style={{
                  width: `${60 + i * 30}px`,
                  height: `${60 + i * 30}px`,
                  left: `${5 + i * 8}%`,
                  top: `${10 + (i % 4) * 20}%`,
                  transform: `translate(${mousePosition.x * (i + 1) * 0.15}px, ${mousePosition.y * (i + 1) * 0.15}px) rotate(${scrollY * 0.2 * (i + 1)}deg) scale(${1 + Math.sin(Date.now() * 0.001 + i) * 0.1})`,
                  transition: 'transform 0.1s ease-out',
                  animationDelay: `${i * 0.15}s`,
                  filter: 'blur(1px)',
                }}
              ></div>
            );
          })}
        </div>

        {/* Dynamic Fashion Silhouettes with Color Overlays */}
        <div 
          className="absolute top-1/4 right-10 opacity-15 group"
          style={{
            transform: `translateY(${scrollY * 0.3}px) rotateY(${mousePosition.x * 0.1}deg)`,
          }}
        >
          <div className="relative overflow-hidden rounded-3xl">
            <img 
              src="https://images.unsplash.com/photo-1566479179817-c2e93c97d5b6?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80" 
              alt=""
              className="w-80 h-96 object-cover transition-all duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/30 via-pink-500/20 to-indigo-600/10 animate-pulse"></div>
          </div>
        </div>

        <div 
          className="absolute bottom-1/4 left-10 opacity-15 group"
          style={{
            transform: `translateY(${scrollY * -0.2}px) rotateY(${mousePosition.x * -0.1}deg)`,
          }}
        >
          <div className="relative overflow-hidden rounded-2xl">
            <img 
              src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80" 
              alt=""
              className="w-72 h-80 object-cover transition-all duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/30 via-teal-500/20 to-cyan-600/10 animate-pulse" style={{ animationDelay: '1s' }}></div>
          </div>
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
            
            {/* Colorful Floating Letters Effect */}
            <div className="absolute inset-0 pointer-events-none">
              {"Timeless".split("").map((letter, i) => {
                const colors = ['text-purple-400/20', 'text-pink-400/20', 'text-indigo-400/20', 'text-emerald-400/20', 'text-amber-400/20', 'text-rose-400/20', 'text-cyan-400/20', 'text-violet-400/20'];
                return (
                  <span
                    key={i}
                    className={`absolute ${colors[i % colors.length]} text-6xl md:text-8xl lg:text-9xl font-display font-light`}
                    style={{
                      left: `${i * 12}%`,
                      transform: `translate(${mousePosition.x * (i + 1) * 0.2}px, ${mousePosition.y * (i + 1) * 0.2}px) rotate(${scrollY * 0.02 * (i + 1)}deg) scale(${1 + Math.sin(Date.now() * 0.002 + i) * 0.1})`,
                      transition: 'transform 0.1s ease-out',
                      animationDelay: `${i * 0.1}s`,
                      filter: `hue-rotate(${(Date.now() * 0.1 + i * 30) % 360}deg)`,
                    }}
                  >
                    {letter}
                  </span>
                );
              })}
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

      {/* Dynamic Rainbow Overlay Effect */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(circle at ${50 + mousePosition.x * 0.1}% ${50 + mousePosition.y * 0.1}%, 
            hsla(${(Date.now() * 0.05) % 360}, 60%, 95%, 0.1) 0%, 
            hsla(${(Date.now() * 0.03 + 60) % 360}, 60%, 95%, 0.05) 30%, 
            transparent 60%)`,
          transform: `scale(${1 + scrollY * 0.0002})`,
        }}
      ></div>
      
      {/* Floating Particles */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 rounded-full animate-parallax-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              background: `hsl(${(i * 30) % 360}, 70%, 60%)`,
              animationDelay: `${i * 0.2}s`,
              animationDuration: `${8 + Math.random() * 4}s`,
            }}
          ></div>
        ))}
      </div>
    </section>
  );
}